import { Router } from 'express';
import healthCheck from './health-check.js';
import taxonomy from './taxonomy.js';
import publicData from './public-data.js';

const router = Router();

export default () => {
    router.get('/health', healthCheck);
    router.get('/data', publicData);
    router.use(taxonomy);

    return router;
};

