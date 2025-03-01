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

	"github.com/CSCMU66/24cs212g10/auth"
	middleware "github.com/CSCMU66/24cs212g10/middleware"
	"github.com/CSCMU66/24cs212g10/models"
	routers "github.com/CSCMU66/24cs212g10/routers"
)

func SetupRoutes() *gin.Engine {
	// Use Gin as router
	router := gin.Default()
	corsCfg := cors.DefaultConfig()
	corsCfg.AllowOrigins = []string{"http://localhost:8080"}
	corsCfg.ExposeHeaders = []string{"*"}
	corsCfg.AllowCredentials = true
	corsCfg.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"}
	corsCfg.AllowHeaders = []string{"Content-Type", "Authorization"}
	router.Use(cors.New(corsCfg))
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
	models.MigrateDB(db)
	// models.Seeds(db)

	// API routes
	api := router.Group("/api")
	// routers.SetProectRoutes(api, db)
	// routers.SetTaskRoutes(api, db)
	routers.SetUserRoutes(api, db)
	routers.SetAuthRoutes(api, db)
	middleware.SetMiddleWareRoutes(api, db)

	router.Run(":3000")
}
