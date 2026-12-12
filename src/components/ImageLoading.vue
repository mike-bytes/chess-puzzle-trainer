
<template>
  <div class="image-loading">
    <div class="loading-overlay">
      <div
        class="loading-spinner"
        aria-label="Loading"
        role="status"
      >
        <span class="spinner-circle" />
      </div>

      <p class="loading-text">
        {{ message }}
      </p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ImageLoading',

  props: {
    message: {
      type: String,
      required: true,
    },
  },
};
</script>

<style scoped>
.image-loading {
  position: relative;
  width: 100%;
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #faf7fc;
}

.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.loading-spinner {
  width: 76px;
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.spinner-circle {
  width: 64px;
  height: 64px;
  border: 7px solid #e2d1f3;
  border-top-color: #70538f;
  border-radius: 50%;
  animation: spinner-rotate 0.8s linear infinite;
}

@keyframes spinner-rotate {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  margin: 0;
  color: #57496c;
  font-size: 1rem;
  font-weight: 700;
}
</style>
