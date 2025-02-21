package models

import "time"

type Projects struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	Name        string    `json:"name" gorm:"size:500;not null"`
	Status      string    `json:"status" gorm:"type:enum('active', 'completed', 'archived');not null"`
	Description string    `json:"description" gorm:"type:text;not null"`
	DueDateAt     time.Time  `json:"due_date" gorm:"column:due_date"`
    CompletedAt *time.Time `json:"complete_date" gorm:"column:complete_date"`
	CreatedAt   time.Time `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time `json:"updated_at" gorm:"autoUpdateTime"`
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
