const fs = require('node:fs/promises');
const path = require('node:path');
const express = require('express');

// Keeps uploads as plain files under uploadsDir. Only suits a host with a persistent disk.
function createDiskStorage({ uploadsDir, publicUrl }) {
  const fileFor = (key) => path.join(uploadsDir, key);

  return {
    // contentType is unused: express.static infers it from the file extension.
    async put(key, buffer) {
      await fs.mkdir(path.dirname(fileFor(key)), { recursive: true });
      await fs.writeFile(fileFor(key), buffer);
    },
    async remove(key) {
      await fs.rm(fileFor(key), { force: true });
    },
    urlFor(key) {
      return `${publicUrl}/${key}`;
    },
    // Express middleware, mounted at publicUrl.
    serve() {
      return express.static(uploadsDir, { maxAge: '7d', index: false });
    },
  };
}

module.exports = { createDiskStorage };
