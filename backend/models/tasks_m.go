package models

import (
	"database/sql/driver"
	"time"
	"fmt"
)

type Tasks struct {
	ID          uint       `json:"id" gorm:"primaryKey"`
	ProjectID   *uint      `json:"project_id" gorm:"default:null"`
	Name        string     `json:"name" gorm:"size:500;not null"`
	Description string     `json:"description" gorm:"type:text;"`
	Status      taskStatus `json:"status" gorm:"type:varchar(50);"`
	DueDateAt   time.Time  `json:"due_date" gorm:"column:due_date"`
	CompletedAt *time.Time `json:"complete_date" gorm:"column:complete_date"`
	CreatedAt   time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time  `json:"updated_at" gorm:"autoUpdateTime"`
}

type TaskUser struct {
	ID        uint       `json:"id" gorm:"primaryKey"`
	UserID    uint       `json:"user_id" gorm:"not null"`
	TaskID    uint 		 `json:"task_id" gorm:"not null"`
	CreatedAt time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt time.Time  `json:"updated_at" gorm:"autoUpdateTime"`
}

type taskStatus string

const (
	processing_t taskStatus = "processing"
	reviewing_t  taskStatus = "reviewing"
	completed_t  taskStatus = "completed"
)

func (p *taskStatus) Scan(value interface{}) error {
	switch v := value.(type) {
	case []byte:
		*p = taskStatus(string(v))
	case string:
		*p = taskStatus(v)
	default:
		return fmt.Errorf("invalid type for projectStatus: %T", value)
	}
	return nil
}

func (p taskStatus) Value() (driver.Value, error) {
	return string(p), nil
}
