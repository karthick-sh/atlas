import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import * as sqlite3 from 'sqlite3';
import * as path from 'path';

interface TableInfo {
  name: string;
  columns: ColumnInfo[];
}

interface ColumnInfo {
  cid: number;
  name: string;
  type: string;
  notnull: number;
  dflt_value: any;
  pk: number;
}

describe('Denon Database Schema Explorer', () => {
  const databaseFiles = [
    { name: 'Main Database (m.db)', path: '/Users/k.shankar/personal/atlas/examples/denon/Engine Library/Database2/m.db' },
    { name: 'History Database (hm.db)', path: '/Users/k.shankar/personal/atlas/examples/denon/Engine Library/Database2/hm.db' },
    { name: 'Sync Database (sm.db)', path: '/Users/k.shankar/personal/atlas/examples/denon/Engine Library/Database2/sm.db' },
    { name: 'Streaming Database (stm.db)', path: '/Users/k.shankar/personal/atlas/examples/denon/Engine Library/Database2/stm.db' }
  ];

  it.each(databaseFiles)('should list all tables in $name', async ({ name, path: dbPath }) => {
    let db: sqlite3.Database | null = null;
    
    try {
      db = await openDatabase(dbPath);
      const tables = await getAllTables(db);
      
      console.log(`\n=== ${name.toUpperCase()} TABLES ===`);
      console.log(`Found ${tables.length} tables:`);
      tables.forEach((table, index) => {
        console.log(`${index + 1}. ${table}`);
      });
      
      expect(tables.length).toBeGreaterThan(0);
    } finally {
      if (db) {
        await closeDatabase(db);
      }
    }
  });

  it.each(databaseFiles)('should list all columns for each table in $name', async ({ name, path: dbPath }) => {
    let db: sqlite3.Database | null = null;
    
    try {
      db = await openDatabase(dbPath);
      const tablesInfo = await getAllTablesWithColumns(db);
      
      console.log(`\n=== ${name.toUpperCase()} SCHEMA ===`);
      tablesInfo.forEach((table) => {
        console.log(`\n📋 TABLE: ${table.name}`);
        console.log('─'.repeat(50));
        
        table.columns.forEach((column) => {
          const nullable = column.notnull ? 'NOT NULL' : 'NULL';
          const primaryKey = column.pk ? ' (PRIMARY KEY)' : '';
          const defaultValue = column.dflt_value !== null ? ` DEFAULT: ${column.dflt_value}` : '';
          
          console.log(`  • ${column.name.padEnd(30)} ${column.type.padEnd(15)} ${nullable}${primaryKey}${defaultValue}`);
        });
      });
      
      expect(tablesInfo.length).toBeGreaterThan(0);
    } finally {
      if (db) {
        await closeDatabase(db);
      }
    }
  });

  it.each(databaseFiles)('should show sample data from key tables in $name', async ({ name, path: dbPath }) => {
    let db: sqlite3.Database | null = null;
    
    try {
      db = await openDatabase(dbPath);
      const allTables = await getAllTables(db);
      const keyTables = ['Track', 'Playlist', 'AlbumArt', 'PerformanceData', 'Information'].filter(table => 
        allTables.includes(table)
      );
      
      console.log(`\n=== SAMPLE DATA FROM ${name.toUpperCase()} KEY TABLES ===`);
      
      for (const tableName of keyTables) {
        try {
          const sampleData = await getSampleData(db, tableName);
          console.log(`\n🔍 SAMPLE DATA FROM ${tableName} in ${name}:`);
          console.log('─'.repeat(60));
          
          if (sampleData.length > 0) {
            // Show column headers
            const columns = Object.keys(sampleData[0]);
            console.log(columns.map(col => col.padEnd(15)).join(' | '));
            console.log(columns.map(() => '─'.repeat(15)).join('─|─'));
            
            // Show up to 3 sample rows
            sampleData.slice(0, 3).forEach((row) => {
              const values = columns.map(col => {
                let value = row[col];
                if (value === null) value = 'NULL';
                if (typeof value === 'string' && value.length > 12) {
                  value = value.substring(0, 12) + '...';
                }
                return String(value).padEnd(15);
              });
              console.log(values.join(' | '));
            });
            
            console.log(`\n(Showing 3 of ${sampleData.length} total records)`);
          } else {
            console.log('No data found in this table');
          }
        } catch (error) {
          console.log(`Error reading ${tableName}: ${error}`);
        }
      }
      
      expect(true).toBe(true); // This test is mainly for exploration
    } finally {
      if (db) {
        await closeDatabase(db);
      }
    }
  });

  it.each(databaseFiles)('should analyze table relationships in $name', async ({ name, path: dbPath }) => {
    let db: sqlite3.Database | null = null;
    
    try {
      db = await openDatabase(dbPath);
      
      console.log(`\n=== ${name.toUpperCase()} TABLE RELATIONSHIPS ANALYSIS ===`);
      
      const relationships = await analyzeRelationships(db);
      
      if (relationships.length > 0) {
        relationships.forEach(rel => {
          console.log(`🔗 ${rel.fromTable}.${rel.fromColumn} → ${rel.toTable}.${rel.toColumn}`);
        });
        expect(relationships.length).toBeGreaterThan(0);
      } else {
        console.log('No foreign key relationships found in this database');
        expect(true).toBe(true); // Some databases might not have FK constraints
      }
    } finally {
      if (db) {
        await closeDatabase(db);
      }
    }
  });

  // Helper functions
  async function openDatabase(dbPath: string): Promise<sqlite3.Database> {
    return new Promise((resolve, reject) => {
      const database = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
        if (err) {
          reject(new Error(`Failed to open database: ${err.message}`));
        } else {
          resolve(database);
        }
      });
    });
  }

  async function closeDatabase(db: sqlite3.Database): Promise<void> {
    return new Promise<void>((resolve) => {
      db.close((err) => {
        if (err) console.error('Error closing database:', err);
        resolve();
      });
    });
  }

  async function getAllTables(db: sqlite3.Database): Promise<string[]> {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT name FROM sqlite_master 
        WHERE type='table' AND name NOT LIKE 'sqlite_%'
        ORDER BY name
      `, (err, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows.map(row => row.name));
        }
      });
    });
  }

  async function getAllTablesWithColumns(db: sqlite3.Database): Promise<TableInfo[]> {
    const tables = await getAllTables(db);
    const tablesInfo: TableInfo[] = [];

    for (const tableName of tables) {
      const columns = await getTableColumns(db, tableName);
      tablesInfo.push({ name: tableName, columns });
    }

    return tablesInfo;
  }

  async function getTableColumns(db: sqlite3.Database, tableName: string): Promise<ColumnInfo[]> {
    return new Promise((resolve, reject) => {
      db.all(`PRAGMA table_info(${tableName})`, (err, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows as ColumnInfo[]);
        }
      });
    });
  }

  async function getSampleData(db: sqlite3.Database, tableName: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      db.all(`SELECT * FROM ${tableName} LIMIT 5`, (err, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  async function analyzeRelationships(db: sqlite3.Database): Promise<Array<{fromTable: string, fromColumn: string, toTable: string, toColumn: string}>> {
    const tables = await getAllTables(db);
    const relationships: Array<{fromTable: string, fromColumn: string, toTable: string, toColumn: string}> = [];
    
    for (const tableName of tables) {
      const foreignKeys = await getForeignKeys(db, tableName);
      foreignKeys.forEach(fk => {
        relationships.push({
          fromTable: tableName,
          fromColumn: fk.from,
          toTable: fk.table,
          toColumn: fk.to
        });
      });
    }
    
    return relationships;
  }

  async function getForeignKeys(db: sqlite3.Database, tableName: string): Promise<Array<{from: string, to: string, table: string}>> {
    return new Promise((resolve, reject) => {
      db.all(`PRAGMA foreign_key_list(${tableName})`, (err, rows: any[]) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows.map((row: any) => ({
            from: row.from,
            to: row.to,
            table: row.table
          })));
        }
      });
    });
  }
});
