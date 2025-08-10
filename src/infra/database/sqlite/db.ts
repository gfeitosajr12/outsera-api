import csv from 'csv-parser';
import fs from 'fs';
import sqlite3 from 'sqlite3';

export async function initializeDatabaseWithCSV(csvFilePath: string): Promise<sqlite3.Database> {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(':memory:', (err) => {
      if (err) return reject(err);
      db.serialize(() => {
        db.run(`
          CREATE TABLE movies (
            year INTEGER,
            title TEXT,
            studios TEXT,
            producers TEXT,
            winner TEXT
          )
        `);
        const insert = db.prepare(`
          INSERT INTO movies (year, title, studios, producers, winner)
          VALUES (?, ?, ?, ?, ?)
        `);
        fs.createReadStream(csvFilePath)
          .pipe(csv({ separator: ';' }))
          .on('data', (row) => {
            insert.run(Number(row.year), row.title, row.studios, row.producers, row.winner === 'yes' ? 'yes' : null);
          })
          .on('end', () => {
            insert.finalize();
            resolve(db);
          })
          .on('error', (error) => reject(error));
      });
    });
  });
}
