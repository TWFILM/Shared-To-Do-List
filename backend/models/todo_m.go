package models

import "time"

type Todo struct {
	ID          uint   `gorm:"primaryKey"`
	UserID      uint   `gorm:"not null"`
	Name        string `gorm:"size:500;not null"`
	Status      string `gorm:"type:enum('pending', 'completed');not null"`
	Description string `gorm:"type:text;not null"`
	CreatedAt   time.Time
	UpdatedAt   *time.Time
}
