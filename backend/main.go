package main

import (
	// "fmt"
	"log"
	// "os"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	// "github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"

	"example.com/golang-restfulapi/auth"
	"example.com/golang-restfulapi/models"
	routers "example.com/golang-restfulapi/routers"
)

func SetupRoutes() *gin.Engine {
	// Use Gin as router
	router := gin.Default()
	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:8080"}, // Only allow frontend
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Content-Type", "Authorization"},
		AllowCredentials: true, // Allow cookies/sessions
		// MaxAge:           12 * time.Hour,
	}))

	// Root route
	router.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "HELLO GOLANG RESTFUL API."})
	})

	return router
}

func main() {
	router := SetupRoutes()
	auth.NewAuth()

	// Connecting to DB
	dsn := "host=postgres user=postgres password=password dbname=todo port=5432 sslmode=disable TimeZone=Asia/Shanghai"
	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		SkipDefaultTransaction: true,
	})
	if err != nil {
		log.Fatalf("Failed to connect to database: %s", err)
	}
	db.AutoMigrate(&models.User{})
	db.AutoMigrate(&models.Projects{})
	db.AutoMigrate(&models.Tasks{})
	
	// API routes
	api := router.Group("/api")
	routers.SetCollectionRoutes(api, db)
	routers.SetProjectRoutes(api, db)
	routers.SetTaskRoutes(api, db)
	routers.SetUserRoutes(api, db)
	routers.SetAuthRoutes(api, db)
	
	router.Run(":3000")
}
