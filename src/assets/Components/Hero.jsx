import React from "react";
import { useState, useEffect } from "react";
import churchphoto from "../Images/churchphoto.jpeg";
import img1 from '../Images/choir1.jpeg'; 
import img2 from '../Images/choir2.jpeg'; 
import img3 from '../Images/choir3.jpeg';
import img4 from '../Images/congregation.jpeg';
import { apiRequest, getAssetUrl } from "../lib/api";

const fallbackGalleryImages = [
  { src: img1, alt: "Choir singing during worship" },
  { src: img2, alt: "Parish choir" },
  { src: img3, alt: "Choir members" },
  { src: img4, alt: "Parish congregation" },
];

function Hero() {
  const [galleryImages, setGalleryImages] = useState(fallbackGalleryImages);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest("/gallery")
      .then((images) => {
        if (active && images.length > 0) {
          setGalleryImages(images.map((image) => ({
            src: getAssetUrl(image.image_url),
            alt: image.alt_text,
          })));
          setCurrentImage(0);
        }
      })
      .catch((error) => console.error("Could not load the parish gallery:", error));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((previousImage) => (previousImage + 1) % galleryImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [galleryImages.length]);
  const nextImage = () => {
    setCurrentImage((prevImage) => (prevImage + 1) % galleryImages.length);
  };

  const prevImage = () => {
    setCurrentImage(
      (prevImage) => (prevImage - 1 + galleryImages.length) % galleryImages.length
    );
  };
  const services=[
    {
      name: "English Service",
      description: "Join us every Sunday at 8:30 AM -10:30 AM for our English service.",
    },
    {
      name: "Kiswahili Service",
      description: "Join us every Sunday at 10:30 AM -12:30 PM for our Kiswahili service.",
    },
    {
      name: "Youth service",
      description: "Join us every Sunday at 9:30-10:30 AM for the youth service.",
    },
    {
      name: "Sunday School",
      description: "Bring your kids for Bible study and learning every Sunday at 9:30 AM.",
    },
  ];  
  return (
    <>
        <section
      className="relative flex min-h-[75vh] items-center overflow-hidden bg-cover bg-center px-6 py-20"
      style={{
        backgroundImage: `url(${churchphoto})`,
      }}
    >
      {/* Soft overlay to brighten the image */}
      <div className="absolute inset-0 bg-white/30"></div>

      {/* Gentle gradient for readable text */}
      <div className="absolute inset-0 bg-gradient-to-r from-white/65 via-white/35 to-transparent"></div>

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <div className="max-w-2xl">
          <p className="mb-4 font-semibold uppercase tracking-[0.18em] text-green-800">
            ACK Nkoroi Parish
          </p>

          <h1 className="mb-6 text-4xl font-extrabold leading-tight text-gray-900 sm:text-5xl md:text-7xl">
            Welcome Home.
            <br />
            <span className="text-green-800">
              Grow in Faith.
            </span>
          </h1>

          <p className="mb-8 max-w-xl text-lg leading-8 text-gray-700 sm:text-xl">
            A place to worship God, find fellowship, grow spiritually,
            and serve our community in Christian love.
          </p>

          <div className="flex flex-wrap gap-4">
            <a
              href="/about"
              className="rounded-lg bg-green-800 px-7 py-4 font-semibold text-white shadow-md transition hover:bg-green-900"
            >
              Discover Our Parish →
            </a>

            <a
              href="#services"
              className="rounded-lg border-2 border-green-800 bg-white/80 px-7 py-4 font-semibold text-green-900 transition hover:bg-green-50"
            >
              Join Us for Worship
            </a>
          </div>

          <div className="mt-8 flex items-center gap-3 text-sm font-medium text-gray-700">
            <span className="h-1 w-10 rounded-full bg-yellow-500"></span>
            Faith • Fellowship • Service
          </div>
        </div>
      </div>
    </section>
    <section id="services" className="bg-gray-50 py-16">
      <div className="mx-auto max-w-7xl px-6 sm:px-6 lg:px-10">
        <h2 className="mb-10 text-center text-3xl font-bold text-green-800">
          Services
        </h2>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <div
              key={service.name}
              className="rounded-2xl bg-white p-6 shadow-lg shadow-gray-100 ring-1 ring-gray-100"
            >
              <h3 className="mb-3 text-xl font-semibold text-green-900">
                {service.name}
              </h3>
              <p className="text-gray-700">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
      <div>
      

      </div>
    </section>
      <section className='w-full bg-gray-50 py-16'>
        <h1 className="flex justify-center text-yellow-800 font-bold text-3xl">Gallery</h1>
        <div id="gallery" className="relative mt-8 h-[320px] w-full overflow-hidden bg-slate-900 sm:h-[420px] md:h-[560px] lg:h-[700px]">
          {galleryImages.map((image, index) => (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${index === currentImage ? 'opacity-100' : 'opacity-0'}`}
              aria-hidden={index !== currentImage}
            />
          ))}
          <button
            type="button"
            onClick={prevImage}
            aria-label="Previous gallery photo"
            className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-2xl text-white transition hover:bg-black/75"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={nextImage}
            aria-label="Next gallery photo"
            className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-2xl text-white transition hover:bg-black/75"
          >
            ›
          </button>
        </div>
</section>
    
    </>

  
  );
}

export default Hero;