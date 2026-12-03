import { DataSource } from 'typeorm';
import { DatabaseConfig } from '../../config/database.config.js';
import { loadEnvironment } from '../../config/environment.js';
import { dataSourceOptions } from './data-source-options.js';

export default new DataSource(dataSourceOptions(DatabaseConfig.fromEnvironment(loadEnvironment())));
