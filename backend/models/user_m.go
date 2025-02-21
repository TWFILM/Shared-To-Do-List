package models

import "time"

type User struct {
	ID          uint       `json:"id" gorm:"primaryKey"`
	Username    string     `json:"username" gorm:"size:500;not null"`
	Email       string     `json:"email" gorm:"size:500;not null"`
	Password    []byte     `json:"password" gorm:"size:500"`
	Avatar      string     `json:"avatar"`
	LoginMethod string     `json:"login_method" gorm:"type:varchar(10);not null"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   *time.Time `json:"updated_at,omitempty"`
}
