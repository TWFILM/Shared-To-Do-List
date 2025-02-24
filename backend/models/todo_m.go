package models

import (
	"database/sql/driver"
	"time"
)

type Todo struct {
	ID          uint   `gorm:"primaryKey"`
	UserID      uint   `gorm:"not null"`
	Name        string `gorm:"size:500;not null"`
	Status      string `gorm:"type:todo_status;not null"`
	Description string `gorm:"type:text;not null"`
	CreatedAt   time.Time
	UpdatedAt   *time.Time
}

type todoStatus string

const (
	notStarted_td todoStatus = "not_started"
	processing_td todoStatus = "processing"
	reviewing_td  todoStatus = "reviewing"
	completed_td  todoStatus = "completed"
)

func (p *todoStatus) Scan(value interface{}) error {
	*p = todoStatus(value.([]byte))
	return nil
}

func (p todoStatus) Value() (driver.Value, error) {
	return string(p), nil
}
