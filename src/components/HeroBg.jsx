export default function HeroBg({ beams = true }) {
  return (
    <div className="hero-bg" aria-hidden="true">
      <span className="orb orb-1" /><span className="orb orb-2" /><span className="orb orb-3" />
      {beams && (<><span className="beam" style={{ left: '18%', animationDelay: '0s' }} /><span className="beam" style={{ left: '52%', animationDelay: '-3s' }} /><span className="beam" style={{ left: '81%', animationDelay: '-5s' }} /></>)}
    </div>
  );
}
