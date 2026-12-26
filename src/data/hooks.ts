import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AnswerInput, ImportedSeed, PrDraftInput, SeedInput, SeedPatch } from '@/types'
import { repository } from '.'

const SEEDS = ['seeds']
const PR_DRAFTS = ['pr_drafts']

export const useSeeds = () => useQuery({ queryKey: SEEDS, queryFn: repository.listSeeds })
export const usePrDrafts = () => useQuery({ queryKey: PR_DRAFTS, queryFn: repository.listPrDrafts })

function useRepositoryMutation<V, R>(mutationFn: (v: V) => Promise<R>, keys: string[][]) {
  const client = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey }))),
  })
}

export const useCreateSeed = () =>
  useRepositoryMutation((input: SeedInput) => repository.createSeed(input), [SEEDS])
export const useUpdateSeed = () =>
  useRepositoryMutation((v: { id: string; patch: SeedPatch }) => repository.updateSeed(v.id, v.patch), [SEEDS])
export const useDeleteSeed = () =>
  useRepositoryMutation((id: string) => repository.deleteSeed(id), [SEEDS, PR_DRAFTS])
export const useImportSeeds = () =>
  useRepositoryMutation(
    (v: { records: ImportedSeed[]; deleteIds: string[] }) => repository.importSeeds(v.records, v.deleteIds),
    [SEEDS, PR_DRAFTS],
  )
export const useCreateAnswer = () =>
  useRepositoryMutation((input: AnswerInput) => repository.createAnswer(input), [SEEDS])
export const useUpdateAnswer = () =>
  useRepositoryMutation((v: { id: string; body: string }) => repository.updateAnswer(v.id, v.body), [SEEDS])
export const useDeleteAnswer = () =>
  useRepositoryMutation((id: string) => repository.deleteAnswer(id), [SEEDS])
export const useCreatePrDraft = () =>
  useRepositoryMutation((input: PrDraftInput) => repository.createPrDraft(input), [PR_DRAFTS])
export const useUpdatePrDraft = () =>
  useRepositoryMutation(
    (v: { id: string; patch: Partial<PrDraftInput> }) => repository.updatePrDraft(v.id, v.patch),
    [PR_DRAFTS],
  )
export const useDeletePrDraft = () =>
  useRepositoryMutation((id: string) => repository.deletePrDraft(id), [PR_DRAFTS])
