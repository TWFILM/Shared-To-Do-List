CREATE TABLE project_users (
  id bigint NOT NULL PRIMARY KEY,
  user_id bigint NOT NULL,
  project_id bigint NOT NULL,
  role_id bigint NOT NULL,
  created_at date NOT NULL,
  updated_at date
);


CREATE TABLE tasks (
  id bigint NOT NULL PRIMARY KEY,
  project_id bigint NOT NULL,
  name varchar(500) NOT NULL,
  description text NOT NULL,
  status enum NOT NULL,
  duedate_at date NOT NULL,
  completed_at date,
  created_at date NOT NULL,
  updated_at date
);


CREATE TABLE users (
  id bigint NOT NULL PRIMARY KEY,
  username varchar(500) NOT NULL,
  password varchar(500) NOT NULL,
  login_method enum NOT NULL,
  created_at date NOT NULL,
  updated_at date
);


CREATE TABLE task_users (
  id bigint NOT NULL PRIMARY KEY,
  user_id bigint NOT NULL,
  task_id bigint NOT NULL,
  created_at date NOT NULL,
  updated_at date
);


CREATE TABLE todos (
  id bigint NOT NULL PRIMARY KEY,
  user_id bigint NOT NULL,
  name varchar(500) NOT NULL,
  status enum NOT NULL,
  description text NOT NULL,
  created_at date NOT NULL,
  updated_at date
);


CREATE TABLE projects (
  id bigint NOT NULL PRIMARY KEY,
  name varchar(500) NOT NULL,
  status enum NOT NULL,
  description text NOT NULL,
  duedate_at date NOT NULL,
  completed_at date NOT NULL,
  created_at date NOT NULL,
  updated_at date
);


CREATE TABLE project_roles (
  id bigint NOT NULL PRIMARY KEY,
  project_id bigint NOT NULL,
  name varchar(500) NOT NULL,
  is_admin boolean NOT NULL,
  created_by date NOT NULL,
  updated_by date
);


ALTER TABLE project_roles ADD CONSTRAINT project_roles_id_fk FOREIGN KEY (id) REFERENCES project_users (role_id);
ALTER TABLE projects ADD CONSTRAINT projects_id_fk FOREIGN KEY (id) REFERENCES project_roles (project_id);
ALTER TABLE projects ADD CONSTRAINT Projects_id_fk FOREIGN KEY (id) REFERENCES tasks (project_id);
ALTER TABLE project_users ADD CONSTRAINT ProjectUsers_projectId_fk FOREIGN KEY (project_id) REFERENCES projects (id);
ALTER TABLE task_users ADD CONSTRAINT TaskUsers_taskId_fk FOREIGN KEY (task_id) REFERENCES tasks (id);
ALTER TABLE todos ADD CONSTRAINT todos_user_id_fk FOREIGN KEY (user_id) REFERENCES users (id);
ALTER TABLE users ADD CONSTRAINT Users_id_fk FOREIGN KEY (id) REFERENCES project_users (user_id);
ALTER TABLE users ADD CONSTRAINT Users_id_fk FOREIGN KEY (id) REFERENCES task_users (user_id);
