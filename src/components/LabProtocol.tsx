interface LabProtocolProps {
  compact?: boolean;
}

export function LabProtocol({compact = false}: LabProtocolProps) {
  const steps = [
    {
      num: '01',
      title: 'Mesurer la masse sur la balance',
      body: 'Vérifiez que la balance indique 0,0 g (utilisez TARE si besoin), posez le cylindre sur le plateau et lisez sa masse en grammes (g).',
    },
    {
      num: '02',
      title: 'Préparer l’éprouvette graduée',
      body: 'Ajustez le volume d’eau initial V₀ (par exemple 50,0 mL) et vérifiez la lecture en millilitres (mL) au bas du ménisque grâce à la loupe.',
    },
    {
      num: '03',
      title: 'Plonger le cylindre et lire V₁',
      body: 'Introduisez le cylindre dans l’eau puis lisez V₁ en mL afin de déterminer le volume d’eau déplacé V₁ − V₀.',
    },
  ];

  if (compact) {
    return (
      <section
        id="protocole"
        aria-label="Mode d’emploi des instruments"
        className="bg-white border border-slate-300 rounded-xl px-5 py-3 shadow-sm"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {steps.map((step) => (
            <div key={step.num} className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-semibold text-sky-700 shrink-0">
                {step.num}.
              </span>
              <span className="text-xs font-medium text-slate-800 leading-snug">
                {step.title}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      id="protocole"
      aria-label="Mode d’emploi des instruments"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="pb-4 border-b border-slate-100">
        <h2 className="text-lg font-semibold text-slate-900">
          Mode d’emploi des instruments
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Étapes pour mesurer la masse (en g) et le volume d’eau déplacé (en mL).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
        {steps.map((step) => (
          <div key={step.num} className="space-y-2">
            <div className="font-mono text-xs font-semibold text-sky-700">
              Étape {step.num}
            </div>
            <h3 className="text-sm font-semibold text-slate-900 leading-snug">
              {step.title}
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {step.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
