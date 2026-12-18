package constant

import "sync/atomic"

var setupDone atomic.Bool

func IsSetup() bool {
	return setupDone.Load()
}

func SetSetup(v bool) {
	setupDone.Store(v)
}
