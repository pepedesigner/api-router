package controller

import (
	"errors"
	"strings"
	"sync"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/constant"
	"github.com/QuantumNous/new-api/model"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Setup struct {
	Status       bool   `json:"status"`
	RootInit     bool   `json:"root_init"`
	DatabaseType string `json:"database_type"`
}

type SetupRequest struct {
	Username           string `json:"username"`
	Password           string `json:"password"`
	ConfirmPassword    string `json:"confirmPassword"`
	SelfUseModeEnabled bool   `json:"SelfUseModeEnabled"`
	DemoSiteEnabled    bool   `json:"DemoSiteEnabled"`
}

func GetSetup(c *gin.Context) {
	isSetup := constant.IsSetup()
	setup := Setup{
		Status: isSetup,
	}
	if isSetup {
		c.JSON(200, gin.H{
			"success": true,
			"data":    setup,
		})
		return
	}
	setup.RootInit = model.RootUserExists()
	setup.DatabaseType = string(common.MainDatabaseType())
	c.JSON(200, gin.H{
		"success": true,
		"data":    setup,
	})
}

// setupMutex serialises PostSetup. The endpoint is anonymous, so two
// concurrent requests could both pass the root-exists check and each create a
// root account.
var setupMutex sync.Mutex

var errSetupAlreadyInitialized = errors.New("system already initialized")

func PostSetup(c *gin.Context) {
	setupMutex.Lock()
	defer setupMutex.Unlock()

	// Check if setup is already completed (both in memory and in DB for multi-instance deployments)
	if constant.IsSetup() || model.GetSetup() != nil {
		constant.SetSetup(true)
		common.ApiErrorT(c, "The system is already initialized")
		return
	}

	// Check if root user already exists
	rootExists := model.RootUserExists()

	var req SetupRequest
	err := c.ShouldBindJSON(&req)
	if err != nil {
		common.ApiErrorT(c, "Invalid parameters")
		return
	}

	// If root doesn't exist, validate and create admin account
	if !rootExists {
		req.Username = strings.TrimSpace(req.Username)
		if req.Username == "" {
			common.ApiErrorT(c, "Invalid parameters")
			return
		}
		// Validate username length: max 12 characters to align with model.User validation
		if len(req.Username) > 12 {
			common.ApiErrorT(c, "Username must be {{max}} characters or fewer", map[string]any{"max": 12})
			return
		}
		// Validate password
		if req.Password != req.ConfirmPassword {
			common.ApiErrorT(c, "Passwords do not match")
			return
		}

		if err := common.ValidateNewAccountPassword(req.Password); err != nil {
			c.JSON(200, gin.H{
				"success": false,
				"message": err.Error(),
			})
			return
		}

		// Create root user
		hashedPassword, err := common.HashAccountPassword(req.Password)
		if err != nil {
			common.ApiErrorT(c, "System error: {{error}}", map[string]any{"error": err.Error()})
			return
		}
		rootUser := model.User{
			Username:    req.Username,
			Password:    hashedPassword,
			Role:        common.RoleRootUser,
			Status:      common.UserStatusEnabled,
			DisplayName: "Root User",
			AccessToken: nil,
			Quota:       100000000,
		}
		// Re-check inside the transaction: a second instance (or a request that
		// slipped past the in-process mutex) must not create a second root or
		// overwrite site options.
		err = model.DB.Transaction(func(tx *gorm.DB) error {
			var count int64
			if err := tx.Unscoped().Model(&model.User{}).
				Where("role = ?", common.RoleRootUser).
				Count(&count).Error; err != nil {
				return err
			}
			if count > 0 {
				return errSetupAlreadyInitialized
			}
			return tx.Create(&rootUser).Error
		})
		if err != nil {
			if errors.Is(err, errSetupAlreadyInitialized) {
				common.ApiErrorT(c, "The system is already initialized")
				return
			}
			common.ApiErrorT(c, "Failed to create the administrator account: {{error}}", map[string]any{"error": err.Error()})
			return
		}
	}

	// Save operation modes to database for persistence (UpdateOption updates in-memory state after DB write succeeds)
	err = model.UpdateOption("SelfUseModeEnabled", boolToString(req.SelfUseModeEnabled))
	if err != nil {
		common.ApiErrorT(c, "Failed to save the self-use mode setting: {{error}}", map[string]any{"error": err.Error()})
		return
	}

	err = model.UpdateOption("DemoSiteEnabled", boolToString(req.DemoSiteEnabled))
	if err != nil {
		common.ApiErrorT(c, "Failed to save the demo site mode setting: {{error}}", map[string]any{"error": err.Error()})
		return
	}

	setup := model.Setup{
		Version:       common.Version,
		InitializedAt: time.Now().Unix(),
	}
	err = model.DB.Create(&setup).Error
	if err != nil {
		common.ApiErrorT(c, "Failed to initialize the system: {{error}}", map[string]any{"error": err.Error()})
		return
	}

	// Only mark the process as initialised once the record is persisted, so a
	// failed write cannot leave the in-memory flag ahead of the database.
	constant.SetSetup(true)

	common.ApiSuccessT(c, "System initialized successfully", nil)
}

func boolToString(b bool) string {
	if b {
		return "true"
	}
	return "false"
}
