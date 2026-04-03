package process

import (
	"fmt"
	"os"
	"os/exec"
	"runtime"
)

// IsGlazeWMRunning checks if GlazeWM process is currently running
func IsGlazeWMRunning() bool {
	if runtime.GOOS != "windows" {
		return false
	}

	cmd := exec.Command("tasklist", "/FI", "IMAGENAME eq glazewm.exe", "/NH")
	output, err := cmd.Output()
	if err != nil {
		return false
	}

	// Check if glazewm.exe is in the output
	return contains(string(output), "glazewm.exe")
}

// ReloadConfig sends a signal to GlazeWM to reload its configuration
func ReloadConfig() error {
	if runtime.GOOS != "windows" {
		return fmt.Errorf("reload only supported on Windows")
	}

	// Try using wm-reload-config command via glazewm CLI if available
	cmd := exec.Command("glazewm", "wm-reload-config")
	if err := cmd.Run(); err != nil {
		// If CLI doesn't work, try alternative methods
		return reloadViaWindowMessage()
	}

	return nil
}

// reloadViaWindowMessage attempts to reload config via Windows message
func reloadViaWindowMessage() error {
	// This is a placeholder for a more complex implementation
	// that would use FindWindow and SendMessage to communicate with GlazeWM
	return fmt.Errorf("could not reload config: GlazeWM CLI not available")
}

// LaunchGlazeWM launches GlazeWM with the specified config path
func LaunchGlazeWM(configPath string) error {
	if runtime.GOOS != "windows" {
		return fmt.Errorf("launch only supported on Windows")
	}

	cmd := exec.Command("glazewm", "-c", configPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Start()
}

// GetGlazeWMPath returns the path to the glazewm executable if found
func GetGlazeWMPath() string {
	if runtime.GOOS != "windows" {
		return ""
	}

	cmd := exec.Command("where", "glazewm")
	output, err := cmd.Output()
	if err != nil {
		return ""
	}

	// Return first line of output (the path)
	for i := 0; i < len(output); i++ {
		if output[i] == '\n' {
			return string(output[:i])
		}
	}
	return string(output)
}

func contains(s, substr string) bool {
	return len(s) >= len(substr) && (s == substr || len(s) > 0 && containsHelper(s, substr))
}

func containsHelper(s, substr string) bool {
	for i := 0; i <= len(s)-len(substr); i++ {
		if s[i:i+len(substr)] == substr {
			return true
		}
	}
	return false
}
