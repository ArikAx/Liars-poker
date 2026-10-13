import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const gameState=sqliteTable('game_state',{id:integer('id').primaryKey(),version:integer('version').notNull(),body:text('body').notNull()});
