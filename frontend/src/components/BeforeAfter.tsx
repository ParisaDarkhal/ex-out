import React from 'react';

export default function BeforeAfter({
  before,
  after,
}: {
  before: string;
  after: string;
}) {
  return (
    <div className="w-full">
      <div style={{ position: 'relative', paddingTop: '56.25%' }}>
        <img
          src={before}
          alt="before"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
        <img
          src={after}
          alt="after"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            mixBlendMode: 'screen',
            opacity: 0.95,
          }}
        />
      </div>
    </div>
  );
}
