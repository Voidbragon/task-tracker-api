import { DefaultNamingStrategy, type Table } from 'typeorm';
import { snakeCase } from 'typeorm/util/StringUtils.js';

export class SnakeCaseNamingStrategy extends DefaultNamingStrategy {
  override columnName(propertyName: string, customName: string | undefined): string {
    return customName ?? snakeCase(propertyName);
  }

  override primaryKeyName(table: Table | string): string {
    return `${this.getTableName(table)}_pkey`;
  }

  override foreignKeyName(table: Table | string, columnNames: string[]): string {
    return this.constraintName(table, columnNames, 'foreign');
  }

  override uniqueConstraintName(table: Table | string, columnNames: string[]): string {
    return this.constraintName(table, columnNames, 'unique');
  }

  override indexName(table: Table | string, columnNames: string[]): string {
    return this.constraintName(table, columnNames, 'index');
  }

  private constraintName(table: Table | string, columnNames: string[], kind: string): string {
    return [this.getTableName(table), ...columnNames, kind].join('_');
  }
}
