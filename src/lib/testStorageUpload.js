import { supabase } from './supabaseClient';

export const testStorageUpload = async () => {
  console.log('--- Testing Storage Bucket Access & RLS ---');
  try {
    const bucketName = 'gallery-images';
    
    // 1. Test Bucket Existence & Config
    const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
    if (bucketError) {
      console.error('Failed to list buckets:', bucketError);
    } else {
      const galleryBucket = buckets.find(b => b.name === bucketName);
      if (galleryBucket) {
        console.log(`Bucket '${bucketName}' found. Public: ${galleryBucket.public}`);
      } else {
        console.warn(`Bucket '${bucketName}' NOT FOUND.`);
      }
    }

    // 2. Create a dummy text file to test upload (simulate image for RLS bypass if needed, but plain text usually fails mime check if strictly enforced. We'll try a tiny fake image)
    const fakeImageContent = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]); // PNG header
    const file = new File([fakeImageContent], 'rls-test-image.png', { type: 'image/png' });
    const filePath = `test/rls-test-${Date.now()}.png`;

    console.log(`Attempting test upload to ${bucketName}/${filePath}...`);
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, file);

    if (uploadError) {
      console.error('Storage Test Upload Failed (Possible RLS issue):', {
        message: uploadError.message,
        name: uploadError.name,
        statusCode: uploadError.statusCode
      });
      return false;
    }

    console.log('Storage Test Upload Succeeded:', uploadData);

    // 3. Clean up test file
    const { error: deleteError } = await supabase.storage
      .from(bucketName)
      .remove([filePath]);

    if (deleteError) {
      console.warn('Failed to clean up test file:', deleteError);
    } else {
      console.log('Test file cleaned up successfully.');
    }

    return true;
  } catch (err) {
    console.error('Unexpected error during storage test:', err);
    return false;
  }
};