import './MemoryCollage.css';

const photos = [
  {
    src: '01_mountains.jpg',
    alt: 'Mountain viewpoint',
  },
  {
    src: 'friends.jpeg',
    alt: 'Friends together',
  },
  {
    src: '02_desert.jpg',
    alt: 'Desert ATV ride',
  },
  {
    src: '03_neon.jpg',
    alt: 'Neon hotel lights',
  },
  {
    src: 'hockey.jpeg',
    alt: 'Hockey teammates',
  },
  {
    src: '04_sunset.jpg',
    alt: 'Sunset over the water',
  },
  {
    src: '06_paris.jpg',
    alt: 'Paris at night',
  },
  {
    src: '05_hockey.jpg',
    alt: 'Field hockey team',
  },
  {
    src: 'nights.jpeg',
    alt: 'City lights at night',
  },
].map((photo) => ({
  ...photo,
  src: `${import.meta.env.BASE_URL}images/memories/${photo.src}`,
}));

export default function MemoryCollage() {
  return (
    <div
      className="memory-scrapbook"
      aria-label="A collage of my favorite memories"
    >
      <div className="memory-scrapbook-grid">
        {photos.map((photo) => (
          <div className="memory-scrapbook-tile" key={photo.src}>
            <img src={photo.src} alt={photo.alt} loading="lazy" />
          </div>
        ))}
      </div>
      <p className="memory-scrapbook-caption">
        Some places, some people, and a few moments worth keeping.
      </p>
    </div>
  );
}
