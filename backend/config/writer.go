package config

import (
	"fmt"
	"os"
	"path/filepath"

	"gopkg.in/yaml.v3"
)

// WriteConfig writes the configuration to the GlazeWM config file
func WriteConfig(content string) error {
	configPath := GetConfigPath()

	// Ensure the directory exists
	dir := filepath.Dir(configPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("failed to create config directory: %w", err)
	}

	// Validate YAML before writing
	var validate map[string]interface{}
	if err := yaml.Unmarshal([]byte(content), &validate); err != nil {
		return fmt.Errorf("invalid YAML: %w", err)
	}

	// Write the config file
	if err := os.WriteFile(configPath, []byte(content), 0644); err != nil {
		return fmt.Errorf("failed to write config file: %w", err)
	}

	return nil
}

// WriteConfigToPath writes configuration to a specific path
func WriteConfigToPath(content string, path string) error {
	// Ensure the directory exists
	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return fmt.Errorf("failed to create directory: %w", err)
	}

	// Validate YAML before writing
	var validate map[string]interface{}
	if err := yaml.Unmarshal([]byte(content), &validate); err != nil {
		return fmt.Errorf("invalid YAML: %w", err)
	}

	// Write the config file
	if err := os.WriteFile(path, []byte(content), 0644); err != nil {
		return fmt.Errorf("failed to write config file: %w", err)
	}

	return nil
}
