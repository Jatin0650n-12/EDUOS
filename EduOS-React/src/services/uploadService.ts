import type { ExtractResponse, UploadedFile } from '../types/models';

import { api } from './api';
const base = api + '/api/private';
const FILES_API = base + '/files';
const EXTRACT_API = base + '/extract';
const headers = () => ({ Authorization: 'Bearer ' + localStorage.getItem('auth_token') });

export const uploadService = {
  uploadFile(file: File, onProgress?: (percent: number) => void): Promise<unknown> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${FILES_API}/upload`);

      xhr.setRequestHeader('Authorization', headers().Authorization);
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch {
            resolve(xhr.responseText);
          }
        } else {
          try {
            const err = JSON.parse(xhr.responseText);
            reject(new Error(err?.message || 'Upload failed'));
          } catch {
            reject(new Error('Upload failed'));
          }
        }
      };

      xhr.onerror = () => reject(new Error('Upload failed'));
      xhr.send(formData);
    });
  },

  async fetchFiles(): Promise<{ username: string; data: UploadedFile[] }> {
    const res = await fetch(`${FILES_API}/getfiles`, {headers: headers()});
    if (!res.ok) {
      throw new Error('Failed to fetch files');
    }
    return res.json();
  },

  async downloadFile(id: string): Promise<Blob> {
    const res = await fetch(`${FILES_API}/download/${id}`, {headers: headers()});
    if (!res.ok) {
      throw new Error('Failed to download file');
    }
    return res.blob();
  },

  async extractSkills(fileId: string): Promise<ExtractResponse> {
    const res = await fetch(`${EXTRACT_API}/${fileId}`, {headers: headers()});
    if (!res.ok) {
      throw new Error('Failed to extract skills');
    }
    return res.json();
  },
};
