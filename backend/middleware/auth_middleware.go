package middleware

import (
	"net/http"
	"strconv"

	"github.com/dgrijalva/jwt-go"
	"github.com/gin-gonic/gin"
	"github.com/CSCMU66/24cs212g10/controllers" // import controllers package
	"gorm.io/gorm"
)

const SecretKey = "secret"

func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		cookie, err := c.Cookie("jwt")
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"message": "Unauthenticated"})
			c.Abort()
			return
		}

		token, err := jwt.ParseWithClaims(cookie, &jwt.StandardClaims{}, func(token *jwt.Token) (interface{}, error) {
			return []byte(SecretKey), nil
		})
		if err != nil || !token.Valid {
			c.JSON(http.StatusUnauthorized, gin.H{"message": "Invalid token"})
			c.Abort()
			return
		}

		claims, ok := token.Claims.(*jwt.StandardClaims)
		if !ok {
			c.JSON(http.StatusUnauthorized, gin.H{"message": "Invalid claims"})
			c.Abort()
			return
		}

		userID, err := strconv.Atoi(claims.Issuer)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"message": "Invalid user ID"})
			c.Abort()
			return
		}

		c.Set("user_id", userID) // Store user_id in context
		c.Next()
	}
}

func SetMiddleWareRoutes(router *gin.RouterGroup, db *gorm.DB) {
	ctrls := controllers.DBController{Database: db}

	router.POST("/tasks", AuthMiddleware(), ctrls.CreateTask)
	router.GET("/tasks", AuthMiddleware(), ctrls.GetTask) // Fetch tasks with user filtering
	router.GET("/tasks/user", AuthMiddleware(), ctrls.GetUserTasks)
	router.PATCH("/tasks/:id", AuthMiddleware(), ctrls.UpdateTask)
	router.DELETE("/tasks/:id", AuthMiddleware(), ctrls.DeleteTask)
}



