package router

import (
	"embed"
	"io"
	"net/http"
	"path"
	"strings"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/controller"
	"github.com/QuantumNous/new-api/middleware"
	"github.com/gin-contrib/gzip"
	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
)

// ThemeAssets holds the embedded frontend assets for both themes.
type ThemeAssets struct {
	DefaultBuildFS   embed.FS
	DefaultIndexPage []byte
	ClassicBuildFS   embed.FS
	ClassicIndexPage []byte
}

func SetWebRouter(router *gin.Engine, assets ThemeAssets) {
	defaultFS := common.EmbedFolder(assets.DefaultBuildFS, "web/default/dist")
	classicFS := common.EmbedFolder(assets.ClassicBuildFS, "web/classic/dist")
	themeFS := common.NewThemeAwareFS(defaultFS, classicFS)

	router.Use(gzip.Gzip(gzip.DefaultCompression))
	router.Use(middleware.GlobalWebRateLimit())
	router.Use(middleware.Cache())
	router.Use(static.Serve("/", themeFS))
	router.NoRoute(func(c *gin.Context) {
		c.Set(middleware.RouteTagKey, "web")
		if strings.HasPrefix(c.Request.RequestURI, "/v1") || strings.HasPrefix(c.Request.RequestURI, "/api") || strings.HasPrefix(c.Request.RequestURI, "/assets") {
			controller.RelayNotFound(c)
			return
		}
		if shouldServeStaticIndex(c.Request.Method) {
			if page, ok := readStaticIndexPage(themeFS, c.Request.URL.Path); ok {
				c.Header("Cache-Control", "public, max-age=300")
				c.Data(http.StatusOK, "text/html; charset=utf-8", page)
				return
			}
		}
		c.Header("Cache-Control", "no-cache")
		if common.GetTheme() == "classic" {
			c.Data(http.StatusOK, "text/html; charset=utf-8", assets.ClassicIndexPage)
		} else {
			c.Data(http.StatusOK, "text/html; charset=utf-8", assets.DefaultIndexPage)
		}
	})
}

func shouldServeStaticIndex(method string) bool {
	return method == http.MethodGet || method == http.MethodHead
}

func readStaticIndexPage(themeFS static.ServeFileSystem, requestPath string) ([]byte, bool) {
	indexPath := nestedStaticIndexPath(requestPath)
	if indexPath == "" {
		return nil, false
	}
	file, err := themeFS.Open(indexPath)
	if err != nil {
		return nil, false
	}
	defer file.Close()
	content, err := io.ReadAll(file)
	if err != nil {
		return nil, false
	}
	return content, true
}

func nestedStaticIndexPath(requestPath string) string {
	cleanPath := path.Clean("/" + requestPath)
	if cleanPath == "/" || strings.Contains(cleanPath, "..") {
		return ""
	}
	return path.Join(cleanPath, "index.html")
}
