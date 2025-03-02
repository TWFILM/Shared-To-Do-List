package models

import (
	"log"

	"gorm.io/gorm"
)

func MigrateDB(db *gorm.DB) {
	// Create ENUM type if it doesn't exist
	if err := db.Exec(`
    DROP TYPE IF EXISTS todo_status CASCADE;
	  CREATE TYPE todo_status AS ENUM ('not_started', 'processing', 'reviewing', 'completed');
    DROP TYPE IF EXISTS task_status CASCADE;
	  CREATE TYPE task_status AS ENUM ('not_started', 'processing', 'reviewing', 'completed');
    DROP TYPE IF EXISTS project_status CASCADE;
	  CREATE TYPE project_status AS ENUM ('not_started', 'processing', 'reviewing', 'completed');
	DROP TYPE IF EXISTS project_role CASCADE;
	  CREATE TYPE project_role AS ENUM ('admin', 'editor', 'viewer');	
	`).Error; err != nil {
		log.Fatalf("failed to create enum todo_status: %v", err)
	}

	// Perform automatic migration for models

	if err := db.AutoMigrate(&User{}, &Projects{}, &ProjectRole{}, &ProjectUser{}, &Tasks{}, &TaskUser{}, &Todo{}); err != nil {
		log.Fatalf("failed to auto migrate models: %v", err)
	}
}
