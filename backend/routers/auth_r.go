package routers

import (
	"github.com/CSCMU66/24cs212g10/controllers"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

func SetAuthRoutes(router *gin.RouterGroup, db *gorm.DB) {
	ctrls := controllers.DBController{Database: db}

	router.GET("/logout/:provider", ctrls.LogoutAuth)
	router.GET("/auth/:provider", ctrls.BeginAuthProviderCallback)
	router.GET("/auth/:provider/callback", ctrls.GetAuthCallbackFunction)
}
