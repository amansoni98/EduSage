export const formatDate = (date, options = {}) => {
  const defaults = { day: 'numeric', month: 'short', year: 'numeric' };
  return new Date(date).toLocaleDateString('en-IN', { ...defaults, ...options });
};

export const formatFileSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const truncate = (str, len = 80) =>
  str?.length > len ? str.slice(0, len) + '…' : str;
