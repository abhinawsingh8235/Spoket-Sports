import { MOCK_VIDEOS } from '../../mock/videos'

export default function Videos() {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-ink">
          YouTube Videos
        </h1>
        <p className="text-sm text-muted">
          Product showcases and pickleball guides from SPOKET SPORTS.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {MOCK_VIDEOS.map((video) => (
          <article
            key={video.id}
            className="bg-white rounded-[14px] overflow-hidden border border-border"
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
              <h2 className="font-medium text-base text-ink">
                {video.title}
              </h2>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
