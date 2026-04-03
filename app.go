package main

import (
	"context"
	"fmt"

	"glazewm-configurator/backend/config"
	"glazewm-configurator/backend/process"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called when the app starts. The context is saved
// so we can call the runtime methods
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
}

// GetConfig reads and returns the current GlazeWM configuration
func (a *App) GetConfig() (string, error) {
	content, err := config.ReadConfig("")
	if err != nil {
		return "", fmt.Errorf("failed to read config: %w", err)
	}
	return content, nil
}

// SaveConfig saves the configuration to the GlazeWM config file
func (a *App) SaveConfig(content string) error {
	if err := config.ValidateConfig(content); err != nil {
		return fmt.Errorf("config validation failed: %w", err)
	}

	if err := config.WriteConfig(content); err != nil {
		return fmt.Errorf("failed to save config: %w", err)
	}

	return nil
}

// ReloadGlazeWM sends a reload signal to GlazeWM
func (a *App) ReloadGlazeWM() error {
	if !process.IsGlazeWMRunning() {
		return fmt.Errorf("GlazeWM is not running")
	}

	if err := process.ReloadConfig(); err != nil {
		return fmt.Errorf("failed to reload: %w", err)
	}

	return nil
}

// IsGlazeWMRunning returns whether GlazeWM process is running
func (a *App) IsGlazeWMRunning() bool {
	return process.IsGlazeWMRunning()
}

// GetConfigPath returns the path to the current config file
func (a *App) GetConfigPath() string {
	return config.GetConfigPath()
}
