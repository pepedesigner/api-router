package setting

import (
	"sync"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// A reader and a writer holding the same read lock would let Go's map
// implementation abort the whole process ("concurrent map read and map
// write"), which is unrecoverable. This test exercises update and read
// concurrently under the race detector: `go test -race` fails if the writer
// still takes RLock.
func TestUpdateModelRequestRateLimitGroupConcurrentWithRead(t *testing.T) {
	original := ModelRequestRateLimitGroup2JSONString()
	t.Cleanup(func() {
		require.NoError(t, UpdateModelRequestRateLimitGroupByJSONString(original))
	})

	const iterations = 200
	var wg sync.WaitGroup
	wg.Add(2)

	go func() {
		defer wg.Done()
		for i := 0; i < iterations; i++ {
			require.NoError(t, UpdateModelRequestRateLimitGroupByJSONString(`{"default":[100,10]}`))
		}
	}()

	go func() {
		defer wg.Done()
		for i := 0; i < iterations; i++ {
			GetGroupRateLimit("default")
			ModelRequestRateLimitGroup2JSONString()
		}
	}()

	wg.Wait()
}

func TestUpdateModelRequestRateLimitGroupReplacesPreviousEntries(t *testing.T) {
	original := ModelRequestRateLimitGroup2JSONString()
	t.Cleanup(func() {
		require.NoError(t, UpdateModelRequestRateLimitGroupByJSONString(original))
	})

	require.NoError(t, UpdateModelRequestRateLimitGroupByJSONString(`{"vip":[50,5]}`))
	require.NoError(t, UpdateModelRequestRateLimitGroupByJSONString(`{"default":[10,1]}`))

	total, success, found := GetGroupRateLimit("default")
	assert.True(t, found)
	assert.Equal(t, 10, total)
	assert.Equal(t, 1, success)

	// The second update replaces the map, so the first group is gone.
	_, _, found = GetGroupRateLimit("vip")
	assert.False(t, found)
}
