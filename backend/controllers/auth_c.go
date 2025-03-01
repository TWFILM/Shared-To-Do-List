package controllers

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/CSCMU66/24cs212g10/models"
	"github.com/dgrijalva/jwt-go"
	"github.com/gin-gonic/gin"
	"github.com/markbates/goth/gothic"
	"gorm.io/gorm"
)

// Handle Google Auth Callback
func (db *DBController) GetAuthCallbackFunction(c *gin.Context) {
	provider := c.Param("provider")
	req := c.Request.WithContext(context.WithValue(c.Request.Context(), "provider", provider))

	user, err := gothic.CompleteUserAuth(c.Writer, req)
	if err != nil {
		log.Println("Auth Error:", err)
		c.JSON(http.StatusUnauthorized, gin.H{
			"error":   "Authentication failed",
			"details": err.Error(),
		})
		return
	}

	var existingUser models.User
	err = db.Database.Where("email = ?", user.Email).First(&existingUser).Error

	if err != nil { // if there is an error quering user by email
		if err == gorm.ErrRecordNotFound {
			// User does not exist, create a new user
			newUser := models.User{
				Username:    user.Name,
				Email:       user.Email,
				Avatar:      user.AvatarURL,
				LoginMethod: "oauth",
			}

			// Debugging: Log new user creation
			log.Println("Creating new user:", newUser)

			if dbErr := db.Database.Create(&newUser).Error; dbErr != nil {
				log.Println("Error saving user to database:", dbErr)
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Database save error", "details": dbErr.Error()})
				return
			}

			existingUser = newUser
		} else { // some db error
			log.Println("Database query error:", err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error", "details": err.Error()})
			return
		}
	}

	if existingUser.LoginMethod == "local" {
		newUser := models.User{
			Username:    user.Name,
			Email:       user.Email,
			Avatar:      user.AvatarURL,
			LoginMethod: "oauth",
		}

		// Debugging: Log new user creation
		log.Println("Creating new userz:", newUser)

		if dbErr := db.Database.Create(&newUser).Error; dbErr != nil {
			log.Println("Error saving user to database:", dbErr)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database save error", "details": dbErr.Error()})
			return
		}

		existingUser = newUser
	}

	claims := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.StandardClaims{
		Issuer:    strconv.Itoa(int(existingUser.ID)),
		ExpiresAt: time.Now().Add(24 * time.Hour).Unix(),
	})

	token, err := claims.SignedString([]byte(SecretKey))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate token"})
		return
	}

	// Set token as a cookie
	c.SetCookie("jwt", token, 86400, "/", "", false, true)

	// Log user information for debugging
	// fmt.Println("Authenticated User:", user)

	// Redirect to frontend after successful login
	fmt.Println("IRON MANN")
	c.Redirect(http.StatusFound, "http://localhost:8080/home")
}

// Start OAuth Authentication Flow
func (db *DBController) BeginAuthProviderCallback(c *gin.Context) {
	provider := c.Param("provider")

	req := c.Request.WithContext(context.WithValue(c.Request.Context(), "provider", provider))
	gothic.BeginAuthHandler(c.Writer, req)
}

// Logout the User
func (db *DBController) LogoutAuth(c *gin.Context) {
	provider := c.Param("provider")
	req := c.Request.WithContext(context.WithValue(c.Request.Context(), "provider", provider))

	err := gothic.Logout(c.Writer, req)
	if err != nil {
		log.Println("Logout Error:", err)
	}

	// Clear session manually
	c.SetCookie("gothic_session", "", -1, "/", "localhost", false, true)

	// Redirect to frontend
	c.Redirect(http.StatusTemporaryRedirect, "http://localhost:8080/login")
}
