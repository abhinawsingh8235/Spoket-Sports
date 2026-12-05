import { MOCK_VIDEOS } from '../../mock/videos'

export default function Videos() {
  return (
    <div className="space-y-5">
      <div className="bg-card rounded-2xl p-5 border border-gray-100 shadow-xs">
        <h1 className="text-2xl font-semibold text-ink">YouTube Videos</h1>
        <p className="text-gray-600 mt-1">
          Product showcases and pickleball guides from SPOKET SPORTS.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {MOCK_VIDEOS.map((video) => (
          <article
            key={video.id}
            className="bg-card rounded-2xl overflow-hidden border border-gray-100 shadow-xs"
          >
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${video.videoId}`}
                title={video.title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
            <div className="p-4">
              <h2 className="font-semibold text-base text-ink">
                {video.title}
              </h2>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
