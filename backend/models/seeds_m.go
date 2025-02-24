package models

import (
	"gorm.io/gorm"
	"time"
)

func Seeds(db *gorm.DB) {

	projects := Projects{Name: "24cs212g10", Description: "fk our life", Status: "not_started", DueDateAt: time.Date(2025, 2, 28, 0, 0, 0, 0, time.UTC), CreatedAt: time.Now()}
	db.Create(&projects)

	tasks := []*Tasks{
		{ProjectID: &projects.ID, Name: "finished login pages", Description: "fk my life", Status: "processing", DueDateAt: time.Date(2025, 2, 28, 0, 0, 0, 0, time.UTC), CreatedAt: time.Now()},
		{ProjectID: &projects.ID, Name: "present", Description: "fk your life", Status: "completed", DueDateAt: time.Date(2025, 3, 2, 0, 0, 0, 0, time.UTC)},
	}

	db.Create(&tasks)
}
