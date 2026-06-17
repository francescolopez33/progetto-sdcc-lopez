import Layout from "../components/Layout";
import Card from "../components/Card";
import "./AnalyticsPage.css";

function AnalyticsPage() {
  return (
    <Layout>
      <section className="analytics-page">
        <div className="analytics-page__header">
          <span className="analytics-page__eyebrow">Insights & reporting</span>
          <h1 className="analytics-page__title">Analytics</h1>
          <p className="analytics-page__description">
            Qui troverai trend, confronto performance, distribuzione degli asset e indicatori
            utili per leggere meglio il tuo portafoglio.
          </p>
        </div>

        <div className="analytics-hero card">
          <div className="analytics-hero__content">
            <div>
              <h2 className="analytics-hero__title">Area statistiche in evoluzione</h2>
              <p className="analytics-hero__text">
                La struttura della pagina è pronta per ospitare grafici, KPI avanzati e viste
                comparative sui tuoi investimenti.
              </p>
            </div>

            <span className="analytics-hero__badge">Work in progress</span>
          </div>
        </div>

        <div className="analytics-grid">
          <Card
            className="analytics-module"
            titolo="Performance overview"
            contenuto="Una panoramica delle performance complessive del portafoglio, con focus su rendimento assoluto e percentuale."
          />

          <Card
            className="analytics-module"
            titolo="Allocazione asset"
            contenuto="Una vista dedicata alla distribuzione tra i vari titoli, utile per capire concentrazione e bilanciamento."
          />

          <Card
            className="analytics-module"
            titolo="Trend storici"
            contenuto="Grafici temporali e confronti per osservare evoluzione del valore e andamento dei titoli principali."
          />
        </div>

        <div className="analytics-empty card">
          <h3 className="analytics-empty__title">Prossimo step</h3>
          <p className="analytics-empty__text">
            Nel prossimo passaggio possiamo collegare questa pagina ai dati reali e inserire
            grafici come asset allocation, top/worst performer e andamento storico.
          </p>
        </div>
      </section>
    </Layout>
  );
}

export default AnalyticsPage;