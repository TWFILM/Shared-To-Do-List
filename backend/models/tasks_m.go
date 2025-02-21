package models

import "time"

type Tasks struct {
	ID          uint   `gorm:"primaryKey"`
	ProjectID   uint   `gorm:"not null"`
	Name        string `gorm:"size:500;not null"`
	Description string `gorm:"type:text;not null"`
	Status      string `gorm:"type:enum('todo', 'in_progress', 'done');not null"`
	DueDateAt   time.Time
	CompletedAt *time.Time
	CreatedAt   time.Time
	UpdatedAt   *time.Time
}

type TaskUser struct {
	ID        uint `gorm:"primaryKey"`
	UserID    uint `gorm:"not null"`
	TaskID    uint `gorm:"not null"`
	CreatedAt time.Time
	UpdatedAt *time.Time
}
