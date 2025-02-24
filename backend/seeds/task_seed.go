package main

import (
	"log"
	"time"

	"github.com/CSCMU66/24cs212g10/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func main() {
	// temp := "postgresql://postgres:password@localhost:5432/todo"
	temp := "host=localhost user=postgres password=password dbname=todo port=5432 sslmode=disable TimeZone=Asia/Shanghai"
	db, err := gorm.Open(postgres.Open(temp))

	if err != nil {
		log.Fatal(err)
	}

	db.AutoMigrate(&models.Tasks{})
	tasks := []*models.Tasks{
		{ProjectID: 1, Name: "finished login pages", Description: "fk my life", Status: "todo", DueDateAt: time.Date(2025, 2, 28, 0, 0, 0, 0, time.UTC), CreatedAt: time.Now()},
		{ProjectID: 1, Name: "present", Description: "fk my life", Status: "todo", DueDateAt: time.Date(2025, 3, 2, 0, 0, 0, 0, time.UTC)},
	}

	result := db.Create(tasks)

	if result.Error != nil {
		// print(result.Error)
		log.Fatal(result.Error)
	}

	print("Finished Seeded")

}
