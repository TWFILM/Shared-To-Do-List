CREATE TABLE "project_users" (
  "id" bigint PRIMARY KEY,
  "user_id" bigint,
  "project_id" bigint,
  "role" projectRole,
  "created_at" date,
  "updated_at" date
);

CREATE TABLE "tasks" (
  "id" bigint PRIMARY KEY,
  "project_id" bigint,
  "name" varchar(500),
  "description" text,
  "status" varchar(50),
  "duedate_at" date,
  "completed_at" date,
  "created_at" date,
  "updated_at" date
);

CREATE TABLE "users" (
  "id" bigint PRIMARY KEY,
  "username" varchar(500),
  "password" varchar(500),
  "login_method" varchar(50),
  "created_at" date,
  "updated_at" date
);

CREATE TABLE "task_users" (
  "id" bigint PRIMARY KEY,
  "user_id" bigint,
  "task_id" bigint,
  "created_at" date,
  "updated_at" date
);

CREATE TABLE "projects" (
  "id" bigint PRIMARY KEY,
  "name" varchar(500),
  "status" varchar(50),
  "description" text,
  "duedate_at" date,
  "completed_at" date,
  "created_at" date,
  "updated_at" date
);

ALTER TABLE "project_users" ADD FOREIGN KEY ("project_id") REFERENCES "projects" ("id");

ALTER TABLE "tasks" ADD FOREIGN KEY ("project_id") REFERENCES "projects" ("id");

ALTER TABLE "task_users" ADD FOREIGN KEY ("task_id") REFERENCES "tasks" ("id");

ALTER TABLE "project_users" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id");

ALTER TABLE "task_users" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id");
