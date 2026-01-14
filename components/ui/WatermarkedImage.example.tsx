/**
 * WatermarkedImage Usage Examples
 *
 * This file demonstrates various usage patterns for the watermarking system.
 * These examples can be copied into your components.
 */

import WatermarkedImage, { WatermarkedDogPhoto } from './WatermarkedImage';
import { DogPhoto } from '../dogs/DogPhoto';

/**
 * Example 1: Basic watermarked image
 */
export function BasicWatermarkedImage() {
  return (
    <WatermarkedImage
      src="/uploads/dog-photo.jpg"
      alt="Beautiful German Shepherd"
      fill
      sizes="(max-width: 768px) 100vw, 50vw"
    />
  );
}

/**
 * Example 2: Watermarked image with custom opacity
 */
export function CustomOpacityImage() {
  return (
    <WatermarkedImage
      src="/uploads/dog-photo.jpg"
      alt="German Shepherd in field"
      fill
      watermarkConfig={{
        opacity: 0.5, // More visible
      }}
    />
  );
}

/**
 * Example 3: Watermark in different position
 */
export function CustomPositionImage() {
  return (
    <WatermarkedImage
      src="/uploads/dog-photo.jpg"
      alt="German Shepherd portrait"
      fill
      watermarkConfig={{
        position: 'bottom-left',
      }}
    />
  );
}

/**
 * Example 4: Disable watermark for specific image
 */
export function NoWatermarkImage() {
  return (
    <WatermarkedImage
      src="/uploads/dog-photo.jpg"
      alt="German Shepherd puppy"
      fill
      watermarked={false}
    />
  );
}

/**
 * Example 5: Using DogPhoto component (recommended for dog photos)
 */
export function DogPhotoExample() {
  const dog = {
    name: 'Rhosyn von Example',
    photo_url: '/uploads/dog-photo.jpg',
  };

  return (
    <DogPhoto
      src={dog.photo_url}
      alt={dog.name}
      className="rounded-lg shadow-lg"
    />
  );
}

/**
 * Example 6: DogPhoto without watermark
 */
export function DogPhotoNoWatermark() {
  return (
    <DogPhoto
      src="/uploads/dog-photo.jpg"
      alt="Training photo"
      watermarked={false}
    />
  );
}

/**
 * Example 7: Using with PayloadCMS media data
 */
export function PayloadCMSMediaExample() {
  // Simulated media object from PayloadCMS
  const media = {
    url: '/uploads/featured-dog.jpg',
    alt: 'Featured German Shepherd',
    watermarked: true, // From PayloadCMS checkbox field
  };

  return (
    <WatermarkedImage
      src={media.url}
      alt={media.alt}
      watermarked={media.watermarked}
      fill
      priority
    />
  );
}

/**
 * Example 8: Grid of watermarked dog photos
 */
export function DogPhotoGrid() {
  const dogs = [
    { id: 1, name: 'Max', photo: '/uploads/max.jpg' },
    { id: 2, name: 'Luna', photo: '/uploads/luna.jpg' },
    { id: 3, name: 'Rex', photo: '/uploads/rex.jpg' },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {dogs.map((dog) => (
        <div key={dog.id} className="aspect-[4/3]">
          <DogPhoto
            src={dog.photo}
            alt={dog.name}
            className="rounded-lg"
          />
        </div>
      ))}
    </div>
  );
}

/**
 * Example 9: Fixed size watermarked image
 */
export function FixedSizeWatermarkedImage() {
  return (
    <WatermarkedImage
      src="/uploads/dog-photo.jpg"
      alt="German Shepherd headshot"
      width={400}
      height={300}
      watermarked={true}
    />
  );
}

/**
 * Example 10: Responsive watermarked image with different sizes
 */
export function ResponsiveWatermarkedImage() {
  return (
    <div className="w-full">
      <WatermarkedImage
        src="/uploads/hero-dog.jpg"
        alt="Hero German Shepherd"
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px"
        priority
        quality={90}
      />
    </div>
  );
}
