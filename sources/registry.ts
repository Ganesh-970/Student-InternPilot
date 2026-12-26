// Complete Registry of ALL 74 Internship Sources (Nothing Silently Dropped)
import type { SourceAdapter, SourceMeta } from "./schema";
import { ncsAdapter } from "./ncs";
import { pmisAdapter } from "./pmis";
import { aicteAdapter } from "./aicte";
import { natsAdapter } from "./nats";
import { napsAdapter } from "./naps";
import { nitiAayogAdapter } from "./niti-aayog";
import { tulipAdapter } from "./tulip";
import { digitalIndiaAdapter } from "./digital-india";
import { dgftAdapter } from "./dgft";
import { ncstAdapter } from "./ncst";
import { mcaAdapter } from "./mca";
import { dpeFinanceAdapter } from "./dpe-finance";
import { wcdAdapter } from "./wcd";
import { mpSkillsAdapter } from "./mp-skills";
import { biharSkillAdapter } from "./bihar-skill";
import { jharkhandSkillAdapter } from "./jharkhand-skill";
import { odishaEtetAdapter } from "./odisha-etet";
import { hsdmHaryanaAdapter } from "./hsdm-haryana";
import { psdmPunjabAdapter } from "./psdm-punjab";
import { uksdmUttarakhandAdapter } from "./uksdm-uttarakhand";
import { assamEgmAdapter } from "./assam-egm";
import { apssdcAdapter } from "./apssdc";
import { kaushalkarAdapter } from "./kaushalkar";
import { kaseKeralaAdapter } from "./kase-kerala";
import { tnskillAdapter } from "./tnskill";
import { tssmTelanganaAdapter } from "./tssm-telangana";
import { mahakaushalyaAdapter } from "./mahakaushalya";
import { mahaswayamAdapter } from "./mahaswayam";
import { gujaratEmploymentAdapter } from "./gujarat-employment";
import { rajasthanLivelihoodsAdapter } from "./rajasthan-livelihoods";
import { internshalaAdapter } from "./internshala";
import { unstopAdapter } from "./unstop";
import { internsnestAdapter } from "./internsnest";
import { hellointernAdapter } from "./hellointern";
import { letsinternAdapter } from "./letsintern";
import { twenty19Adapter } from "./twenty19";
import { makeinternAdapter } from "./makeintern";
import { freshersworldAdapter } from "./freshersworld";
import { naukriAdapter } from "./naukri";
import { linkedinJobsAdapter } from "./linkedin-jobs";
import { indeedIndiaAdapter } from "./indeed-india";
import { founditAdapter } from "./foundit";
import { cutshortAdapter } from "./cutshort";
import { instahyreAdapter } from "./instahyre";
import { hirectAdapter } from "./hirect";
import { apnaAdapter } from "./apna";
import { shineAdapter } from "./shine";
import { workindiaAdapter } from "./workindia";
import { hiristAdapter } from "./hirist";
import { wellfoundAdapter } from "./wellfound";
import { youth4workAdapter } from "./youth4work";
import { cuvetteAdapter } from "./cuvette";
import { gfgJobsAdapter } from "./gfg-jobs";
import { greenhouseAdapter } from "./greenhouse";
import { leverAdapter } from "./lever";
import { workdayAdapter } from "./workday";
import { ashbyAdapter } from "./ashby";
import { smartrecruitersAdapter } from "./smartrecruiters";
import { oracleCloudAdapter } from "./oracle-cloud";
import { eightfoldAdapter } from "./eightfold";
import { sapSuccessfactorsAdapter } from "./sap-successfactors";
import { kekaAdapter } from "./keka";
import { greythrAdapter } from "./greythr";
import { zohoRecruitAdapter } from "./zoho-recruit";
import { hirehuntAdapter } from "./hirehunt";
import { apifyIndiaJobsAdapter } from "./apify-india-jobs";
import { apifyAtsJobsAdapter } from "./apify-ats-jobs";
import { apifyInternshalaAdapter } from "./apify-internshala";
import { easyjobsGhAdapter } from "./easyjobs-gh";
import { maze006ScraperAdapter } from "./maze006-scraper";
import { omkarcloudInternshalaAdapter } from "./omkarcloud-internshala";
import { paulieAdityaIndiaAdapter } from "./paulie-aditya-india";
import { jsearchAdapter } from "./jsearch";
import { kaggleAicteAdapter } from "./kaggle-aicte";

export const ALL_SOURCE_ADAPTERS: SourceAdapter[] = [
  ncsAdapter,
  pmisAdapter,
  aicteAdapter,
  natsAdapter,
  napsAdapter,
  nitiAayogAdapter,
  tulipAdapter,
  digitalIndiaAdapter,
  dgftAdapter,
  ncstAdapter,
  mcaAdapter,
  dpeFinanceAdapter,
  wcdAdapter,
  mpSkillsAdapter,
  biharSkillAdapter,
  jharkhandSkillAdapter,
  odishaEtetAdapter,
  hsdmHaryanaAdapter,
  psdmPunjabAdapter,
  uksdmUttarakhandAdapter,
  assamEgmAdapter,
  apssdcAdapter,
  kaushalkarAdapter,
  kaseKeralaAdapter,
  tnskillAdapter,
  tssmTelanganaAdapter,
  mahakaushalyaAdapter,
  mahaswayamAdapter,
  gujaratEmploymentAdapter,
  rajasthanLivelihoodsAdapter,
  internshalaAdapter,
  unstopAdapter,
  internsnestAdapter,
  hellointernAdapter,
  letsinternAdapter,
  twenty19Adapter,
  makeinternAdapter,
  freshersworldAdapter,
  naukriAdapter,
  linkedinJobsAdapter,
  indeedIndiaAdapter,
  founditAdapter,
  cutshortAdapter,
  instahyreAdapter,
  hirectAdapter,
  apnaAdapter,
  shineAdapter,
  workindiaAdapter,
  hiristAdapter,
  wellfoundAdapter,
  youth4workAdapter,
  cuvetteAdapter,
  gfgJobsAdapter,
  greenhouseAdapter,
  leverAdapter,
  workdayAdapter,
  ashbyAdapter,
  smartrecruitersAdapter,
  oracleCloudAdapter,
  eightfoldAdapter,
  sapSuccessfactorsAdapter,
  kekaAdapter,
  greythrAdapter,
  zohoRecruitAdapter,
  hirehuntAdapter,
  apifyIndiaJobsAdapter,
  apifyAtsJobsAdapter,
  apifyInternshalaAdapter,
  easyjobsGhAdapter,
  maze006ScraperAdapter,
  omkarcloudInternshalaAdapter,
  paulieAdityaIndiaAdapter,
  jsearchAdapter,
  kaggleAicteAdapter,
];

export const ALL_SOURCE_META: SourceMeta[] = ALL_SOURCE_ADAPTERS.map((a) => a.meta);

export function getSourceAdapter(id: string): SourceAdapter | undefined {
  return ALL_SOURCE_ADAPTERS.find((a) => a.meta.id === id);
}
