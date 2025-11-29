const { PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { v4: uuidv4 } = require('uuid');
const s3Client = require('./s3Client');
const config = require('./config');
const { getYearMonthDay } = require('./utils');

const BUCKET = config.aws.bucketName;

// Helper to read JSON from S3
const getJson = async (key) => {
    try {
        const command = new GetObjectCommand({ Bucket: BUCKET, Key: key });
        const response = await s3Client.send(command);
        const str = await response.Body.transformToString();
        return JSON.parse(str);
    } catch (err) {
        if (err.name === 'NoSuchKey') return null;
        throw err;
    }
};

// Helper to write JSON to S3
const putJson = async (key, data) => {
    const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: JSON.stringify(data),
        ContentType: 'application/json',
    });
    await s3Client.send(command);
};

// Helper to write empty index file
const putIndex = async (key) => {
    const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: '',
    });
    await s3Client.send(command);
};

// Helper to delete object
const deleteKey = async (key) => {
    const command = new DeleteObjectCommand({ Bucket: BUCKET, Key: key });
    await s3Client.send(command);
};

// Helper to list keys in a prefix
const listKeys = async (prefix) => {
    const command = new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix });
    const response = await s3Client.send(command);
    return (response.Contents || []).map(c => c.Key);
};

const createAgendamento = async (req, res) => {
    try {
        const id = uuidv4();
        const agendamento = { ...req.body, id };
        const { idVoluntario, idEspecialidade, dataInicio } = agendamento;
        const { year, month, day } = getYearMonthDay(dataInicio);

        // 1. Save Main Object
        await putJson(`agendamentos/${id}.json`, agendamento);

        // 2. Index Voluntario
        if (idVoluntario) {
            await putIndex(`index/voluntario/${idVoluntario}/${id}.json`);
        }

        // 3. Index Especialidade
        if (idEspecialidade) {
            await putIndex(`index/especialidade/${idEspecialidade}/${id}.json`);
        }

        // 4. Index Data
        if (dataInicio) {
            await putIndex(`index/data/${year}/${month}/${day}/${id}.json`);
        }

        res.status(201).json(agendamento);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

const getAgendamentos = async (req, res) => {
    try {
        const { id, idVoluntario, idEspecialidade, dataInicio } = req.query;

        // Strategy 1: Direct ID
        if (id) {
            const data = await getJson(`agendamentos/${id}.json`);
            if (!data) return res.status(404).json({ error: 'Not found' });
            return res.json(data);
        }

        let candidateIds = null;

        // Strategy 2 & 3: Filter by Voluntario
        if (idVoluntario) {
            const keys = await listKeys(`index/voluntario/${idVoluntario}/`);
            const ids = keys.map(k => k.split('/').pop().replace('.json', ''));
            candidateIds = ids;
        }

        // Filter by Especialidade
        if (idEspecialidade) {
            const keys = await listKeys(`index/especialidade/${idEspecialidade}/`);
            const ids = keys.map(k => k.split('/').pop().replace('.json', ''));
            if (candidateIds === null) {
                candidateIds = ids;
            } else {
                // Intersection
                candidateIds = candidateIds.filter(x => ids.includes(x));
            }
        }

        if (dataInicio) {
            const { year, month, day } = getYearMonthDay(dataInicio);
            const keys = await listKeys(`index/data/${year}/${month}/${day}/`);
            const ids = keys.map(k => k.split('/').pop().replace('.json', ''));
            if (candidateIds === null) {
                candidateIds = ids;
            } else {
                candidateIds = candidateIds.filter(x => ids.includes(x));
            }
        }

        if (candidateIds === null) {
            return res.json([]);
        }

        // Fetch all candidates
        const results = await Promise.all(candidateIds.map(cid => getJson(`agendamentos/${cid}.json`)));
        res.json(results.filter(r => r !== null));

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

const updateAgendamento = async (req, res) => {
    try {
        const { id } = req.params;
        const oldData = await getJson(`agendamentos/${id}.json`);
        if (!oldData) return res.status(404).json({ error: 'Not found' });

        const newData = { ...oldData, ...req.body, id }; // Ensure ID doesn't change
        const { idVoluntario: oldVol, idEspecialidade: oldEsp, dataInicio: oldDate } = oldData;
        const { idVoluntario: newVol, idEspecialidade: newEsp, dataInicio: newDate } = newData;

        // Update Voluntario Index
        if (oldVol !== newVol) {
            if (oldVol) await deleteKey(`index/voluntario/${oldVol}/${id}.json`);
            if (newVol) await putIndex(`index/voluntario/${newVol}/${id}.json`);
        }

        // Update Especialidade Index
        if (oldEsp !== newEsp) {
            if (oldEsp) await deleteKey(`index/especialidade/${oldEsp}/${id}.json`);
            if (newEsp) await putIndex(`index/especialidade/${newEsp}/${id}.json`);
        }

        // Update Data Index
        if (oldDate !== newDate) {
            if (oldDate) {
                const { year, month, day } = getYearMonthDay(oldDate);
                await deleteKey(`index/data/${year}/${month}/${day}/${id}.json`);
            }
            if (newDate) {
                const { year, month, day } = getYearMonthDay(newDate);
                await putIndex(`index/data/${year}/${month}/${day}/${id}.json`);
            }
        }

        // Update Main Object
        await putJson(`agendamentos/${id}.json`, newData);

        res.json(newData);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

const deleteAgendamento = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await getJson(`agendamentos/${id}.json`);
        if (!data) return res.status(404).json({ error: 'Not found' });

        const { idVoluntario, idEspecialidade, dataInicio } = data;

        // Delete Main Object
        await deleteKey(`agendamentos/${id}.json`);

        // Delete Indexes
        if (idVoluntario) await deleteKey(`index/voluntario/${idVoluntario}/${id}.json`);
        if (idEspecialidade) await deleteKey(`index/especialidade/${idEspecialidade}/${id}.json`);
        if (dataInicio) {
            const { year, month, day } = getYearMonthDay(dataInicio);
            await deleteKey(`index/data/${year}/${month}/${day}/${id}.json`);
        }

        res.status(204).send();
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createAgendamento,
    getAgendamentos,
    updateAgendamento,
    deleteAgendamento,
};
