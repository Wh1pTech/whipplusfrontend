export const downloadFile = (downloadUrl, fileName) => {
    if (!downloadUrl) {
        console.error('Download URL is missing');
        return false;
    }

    try {
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = fileName || 'download';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return true;
    } catch (error) {
        console.error('Error downloading file:', error);
        return false;
    }
}; 