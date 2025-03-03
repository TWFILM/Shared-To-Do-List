package models

import (
	"database/sql/driver"
	"time"
	"fmt"
)

type Projects struct {
	ID          uint       `json:"id" gorm:"primaryKey"`
	Name        string     `json:"name" gorm:"size:500;not null"`
	Status  	projectStatus `json:"status" gorm:"type:varchar(50);"`
	Description string     `json:"description" gorm:"type:text;not null"`
	DueDateAt   time.Time  `json:"due_date" gorm:"column:due_date"`
	CompletedAt *time.Time `json:"complete_date" gorm:"column:complete_date"`
	CreatedAt   time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt   time.Time  `json:"updated_at" gorm:"autoUpdateTime"`
}

type ProjectRole struct {
	ID        uint       `json:"id" gorm:"primaryKey"`
	ProjectID uint 	     `json:"project_id" gorm:"not null"`
	Name      string     `json:"name" gorm:"size:500;not null"`
	IsAdmin   bool   	 `json:"is_admin" gorm:"not null"`
	CreatedAt time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt time.Time  `json:"updated_at" gorm:"autoUpdateTime"`
}

type ProjectUser struct {
	ID        uint       `json:"id" gorm:"primaryKey"`
	UserID    uint       `json:"user_id" gorm:"not null"`
	ProjectID uint 		 `json:"project_id" gorm:"not null"`
	Role 	  projectRole `json:"role" gorm:"type:varchar(50);"`
	CreatedAt time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt time.Time  `json:"updated_at" gorm:"autoUpdateTime"`	
}

type projectStatus string

const (
	processing_p projectStatus = "processing"
	reviewing_p  projectStatus = "reviewing"
	completed_p  projectStatus = "completed"
)

func (p *projectStatus) Scan(value interface{}) error {
	switch v := value.(type) {
	case []byte:
		*p = projectStatus(string(v))
	case string:
		*p = projectStatus(v)
	default:
		return fmt.Errorf("invalid type for projectStatus: %T", value)
	}
	return nil
}

func (p projectStatus) Value() (driver.Value, error) {
	return string(p), nil
}


type projectRole string

const (
	admin_p   projectRole = "admin"
	editor_p  projectRole = "editor"
	viewer_p  projectRole = "viewer"
)


func (p *projectRole) Scan(value interface{}) error {
	switch v := value.(type) {
	case []byte:
		*p = projectRole(string(v))
	case string:
		*p = projectRole(v)
	default:
		return fmt.Errorf("invalid type for projectRole: %T", value)
	}
	return nil
}

func (p projectRole) Value() (driver.Value, error) {
	return string(p), nil
}