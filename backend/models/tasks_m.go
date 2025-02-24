package models

import "time"

type Tasks struct {
	ID          uint   	`json:"id" gorm:"primaryKey"`
	ProjectID   *uint   	`json:"project_id" gorm:"default:null"`
	Name        string  `json:"name" gorm:"size:500;not null"`
	Description string  `json:"description" gorm:"type:text;"`
	Status      string 	`json:"status" gorm:"type:varchar(10)"`	
	DueDateAt     time.Time  `json:"due_date" gorm:"column:due_date"`
    CompletedAt *time.Time `json:"complete_date" gorm:"column:complete_date"`
	CreatedAt   time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time `json:"updated_at" gorm:"autoUpdateTime"`
}

type TaskUser struct {
	ID        uint `gorm:"primaryKey"`
	UserID    uint `gorm:"not null"`
	TaskID    uint `gorm:"not null"`
	CreatedAt time.Time
	UpdatedAt *time.Time
}
