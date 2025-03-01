package auth

import (
	"log"
	"os"

	"github.com/gorilla/sessions"
	"github.com/joho/godotenv"
	"github.com/markbates/goth"
	"github.com/markbates/goth/gothic"
	"github.com/markbates/goth/providers/google"
	"github.com/markbates/goth/providers/github"
)

const (
	key    = "superSecretRandomKeyHere" // Use a secure key in production!
	MaxAge = 86400 * 30                 // 30 days
	IsProd = false                      // Change to true in production (for secure cookies)
)

// Initialize Authentication
func NewAuth() {
	err := godotenv.Load(".env.dev")
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	googleClientId := os.Getenv("GOOGLE_CLIENT_ID")
	googleClientSecret := os.Getenv("GOOGLE_CLIENT_SECRET")
	githubClientID := os.Getenv("GITHUB_CLIENT_ID")
	gitbubClientSecret := os.Getenv("GITHUB_CLIENT_SECRET")

	// Create a session store
	store := sessions.NewCookieStore([]byte(key))
	store.MaxAge(MaxAge)
	store.Options.Path = "/"
	store.Options.HttpOnly = true
	store.Options.Secure = IsProd
	store.Options.SameSite = 2 // SameSite=Lax

	// Attach store to gothic (Goth session handling)
	gothic.Store = store

	// Set up Google OAuth provider
	goth.UseProviders(
		google.New(googleClientId, googleClientSecret, "http://localhost:3000/api/auth/google/callback",
		"email", "profile"),
		github.New(githubClientID, gitbubClientSecret, "http://localhost:3000/api/auth/github/callback", "user"),
	)
}
