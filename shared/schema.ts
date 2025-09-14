import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  decimal,
  text,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Soil data uploads table
export const soilDataUploads = pgTable("soil_data_uploads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  filename: varchar("filename").notNull(),
  originalFilename: varchar("original_filename").notNull(),
  totalRows: integer("total_rows").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Individual soil data points
export const soilDataPoints = pgTable("soil_data_points", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uploadId: varchar("upload_id").notNull().references(() => soilDataUploads.id),
  x: decimal("x", { precision: 10, scale: 6 }).notNull(),
  y: decimal("y", { precision: 10, scale: 6 }).notNull(),
  voltage: decimal("voltage", { precision: 8, scale: 3 }).notNull(),
  pollutant: decimal("pollutant", { precision: 10, scale: 4 }).notNull(),
  riskLevel: varchar("risk_level").notNull(), // 'safe', 'moderate', 'high'
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  uploads: many(soilDataUploads),
}));

export const soilDataUploadsRelations = relations(soilDataUploads, ({ one, many }) => ({
  user: one(users, {
    fields: [soilDataUploads.userId],
    references: [users.id],
  }),
  dataPoints: many(soilDataPoints),
}));

export const soilDataPointsRelations = relations(soilDataPoints, ({ one }) => ({
  upload: one(soilDataUploads, {
    fields: [soilDataPoints.uploadId],
    references: [soilDataUploads.id],
  }),
}));

// Schemas
export const insertSoilDataUploadSchema = createInsertSchema(soilDataUploads).omit({
  id: true,
  uploadedAt: true,
});

export const insertSoilDataPointSchema = createInsertSchema(soilDataPoints).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type SoilDataUpload = typeof soilDataUploads.$inferSelect;
export type InsertSoilDataUpload = z.infer<typeof insertSoilDataUploadSchema>;
export type SoilDataPoint = typeof soilDataPoints.$inferSelect;
export type InsertSoilDataPoint = z.infer<typeof insertSoilDataPointSchema>;
