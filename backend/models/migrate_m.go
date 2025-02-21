package models

import "gorm.io/gorm"

func MigrateDB(db *gorm.DB) {
	db.AutoMigrate(&User{}, &Projects{}, &ProjectRole{}, &ProjectUser{}, &Tasks{}, &TaskUser{}, &Todo{})
}
