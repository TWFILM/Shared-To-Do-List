package controllers

import (
	"net/http"
	"strconv"
	"time"
	"fmt"

	"github.com/CSCMU66/24cs212g10/models"
	"github.com/dgrijalva/jwt-go"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

const SecretKey = "secret"

// Register user
func (db *DBController) Register(c *gin.Context) {
	var data map[string]string

	if err := c.BindJSON(&data); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	loginMethod := data["login_method"]
	if loginMethod == "" {
		loginMethod = "local" // Default to local authentication
	}

	if loginMethod != "local" && loginMethod != "oauth" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid login method"})
		return
	}

	var existingUser models.User
	if err := db.Database.Where("email = ?", data["email"]).First(&existingUser).Error; err == nil &&
		existingUser.LoginMethod == "local" {
		c.JSON(http.StatusConflict, gin.H{"error": "Email is already registered. Please log in instead."})
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(data["password"]), 14)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	avatarURL := GenerateAvatarURL(data["email"], data["username"])
	fmt.Println("Avatar:", avatarURL)

	user := models.User{
		Username:    data["username"],
		Email:       data["email"],
		Password:    hashedPassword,
		Avatar:      avatarURL,
		LoginMethod: loginMethod,
	}

	if err := db.Database.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create user"})
		return
	}

	c.JSON(http.StatusOK, user)
}

// Login user
func (db *DBController) Login(c *gin.Context) {
	var data map[string]string

	if err := c.BindJSON(&data); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	var user models.User
	if err := db.Database.Where("email = ? AND login_method = ?", data["email"], "local").First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	if err := bcrypt.CompareHashAndPassword(user.Password, []byte(data["password"])); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Incorrect password"})
		return
	}

	// Generate JWT token
	claims := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.StandardClaims{
		Issuer:    strconv.Itoa(int(user.ID)),
		ExpiresAt: time.Now().Add(24 * time.Hour).Unix(),
	})

	token, err := claims.SignedString([]byte(SecretKey))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate token"})
		return
	}

	// Set token as a cookie
	c.SetCookie("jwt", token, 86400, "/", "", false, true)

	c.JSON(http.StatusOK, gin.H{"message": "success"})
}

// Get user details
func (db *DBController) User(c *gin.Context) {
	cookie, err := c.Cookie("jwt")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated"})
		return
	}

	token, err := jwt.ParseWithClaims(cookie, &jwt.StandardClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(SecretKey), nil
	})

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	claims, ok := token.Claims.(*jwt.StandardClaims)
	if !ok || !token.Valid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := db.Database.Where("id = ?", claims.Issuer).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	if user.Avatar == "" {
		user.Avatar = GenerateAvatarURL(user.Email, user.Username)
	}

	c.JSON(http.StatusOK, user)
}

// Logout user
func (db *DBController) Logout(c *gin.Context) {
	c.SetCookie("jwt", "", -1, "/", "", false, true)
	c.JSON(http.StatusOK, gin.H{"message": "success"})
}


func (db *DBController) GetAllUsers(c *gin.Context) {
	var users []models.User
	id := c.Query("id")

	if id != "" {
		// Convert ID to integer
		userID, err := strconv.Atoi(id)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
			return
		}

		// Fetch single user
		var user models.User
		if err := db.Database.Where("id = ?", userID).First(&user).Error; err != nil {
			c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
			return
		}

		c.JSON(http.StatusOK, user) // Return single user
		return
	}

	// Fetch all users if no ID provided
	if err := db.Database.Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch users"})
		return
	}

	c.JSON(http.StatusOK, users) // Return list of users
}


// Update user profile
func (db *DBController) UpdateUserProfile(c *gin.Context) {
	cookie, err := c.Cookie("jwt")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated"})
		return
	}

	token, err := jwt.ParseWithClaims(cookie, &jwt.StandardClaims{}, func(token *jwt.Token) (interface{}, error) {
		return []byte(SecretKey), nil
	})

	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	claims, ok := token.Claims.(*jwt.StandardClaims)
	if !ok || !token.Valid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}

	var user models.User
	if err := db.Database.Where("id = ?", claims.Issuer).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	// รับข้อมูลใหม่จาก body
	var updateData map[string]string
	if err := c.BindJSON(&updateData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	// ตรวจสอบรหัสผ่านถ้าเป็น Local user
	if user.LoginMethod == "local" {
		if err := bcrypt.CompareHashAndPassword(user.Password, []byte(updateData["password"])); err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "Incorrect password"})
			return
		}
	}

	// ตรวจสอบว่ามีการเปลี่ยนชื่อหรือไม่
	if user.Username != updateData["username"] {
		user.Avatar = GenerateAvatarURL(user.Email, updateData["username"])
	}

	// อัปเดตข้อมูล
	user.Username = updateData["username"]
	user.Email = updateData["email"]
	db.Database.Save(&user)

	// ✅ ส่งข้อมูลใหม่กลับไป
	c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully", "user": user})
}

// CheckEmailExists ตรวจสอบว่าอีเมลมีอยู่แล้วหรือไม่
func (db *DBController) CheckEmailExists(c *gin.Context) {
	email := c.Query("email")
	if email == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Email parameter is required"})
		return
	}

	var user models.User
	if err := db.Database.Where("email = ?", email).First(&user).Error; err == nil {
		c.JSON(http.StatusOK, gin.H{"exists": true}) // ✅ อีเมลซ้ำ
	} else {
		c.JSON(http.StatusOK, gin.H{"exists": false}) // ✅ อีเมลใช้ได้
	}
}

// GenerateAvatarURL สร้าง URL Avatar อัตโนมัติจากอีเมลและชื่อ
func GenerateAvatarURL(email, name string) string {
	fmt.Println("Generating Avatar for:", email, name) // ✅ Debug
	bgcolor := "333333"  // สีเข้ม
	fgcolor := "ffffff"  // สีขาว

	fname := string(name[0])
	lname := ""
	nameParts := SplitName(name)
	if len(nameParts) > 1 {
		lname = string(nameParts[1][0])
	}

	avatarUrl := fmt.Sprintf("https://ui-avatars.com/api/?name=%s+%s&background=%s&color=%s",
		fname, lname, bgcolor, fgcolor)

	fmt.Println("Generated Avatar URL:", avatarUrl) // ✅ Debug
	return avatarUrl
}

func SplitName(name string) []string {
	var parts []string
	for _, word := range SplitWords(name) {
		parts = append(parts, word)
	}
	return parts
}

func SplitWords(s string) []string {
	var words []string
	word := ""
	for _, r := range s {
		if r == ' ' {
			if word != "" {
				words = append(words, word)
				word = ""
			}
		} else {
			word += string(r)
		}
	}
	if word != "" {
		words = append(words, word)
	}
	return words
}