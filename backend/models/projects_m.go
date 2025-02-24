package models

import (
	"database/sql/driver"
	"time"
)

type Projects struct {
	ID          uint       `json:"id" gorm:"primaryKey"`
	Name        string     `json:"name" gorm:"size:500;not null"`
	Status      string     `json:"status" gorm:"type:project_status"`
	Description string     `json:"description" gorm:"type:text;not null"`
	DueDateAt   time.Time  `json:"due_date" gorm:"column:due_date"`
	CompletedAt *time.Time `json:"complete_date" gorm:"column:complete_date"`
	CreatedAt   time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time  `json:"updated_at" gorm:"autoUpdateTime"`
}

type ProjectRole struct {
	ID        uint   `gorm:"primaryKey"`
	ProjectID uint   `gorm:"not null"`
	Name      string `gorm:"size:500;not null"`
	IsAdmin   bool   `gorm:"not null"`
	CreatedBy time.Time
	UpdatedBy *time.Time
}

type ProjectUser struct {
	ID        uint `gorm:"primaryKey"`
	UserID    uint `gorm:"not null"`
	ProjectID uint `gorm:"not null"`
	RoleID    uint `gorm:"not null"`
	CreatedAt time.Time
	UpdatedAt *time.Time
}

type projectStatus string

const (
	notStarted_p projectStatus = "not_started"
	processing_p projectStatus = "processing"
	reviewing_p  projectStatus = "reviewing"
	completed_p  projectStatus = "completed"
)

func (p *projectStatus) Scan(value interface{}) error {
	*p = projectStatus(value.([]byte))
	return nil
}

func (p projectStatus) Value() (driver.Value, error) {
	return string(p), nil
}
