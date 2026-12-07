using System;
using System.Threading.Tasks;
using UnityEngine;
using UnityEngine.AddressableAssets;
using UnityEngine.ResourceManagement.AsyncOperations;

// Implements docs/unity-contract.md. Unity lifecycle and completion callbacks run on the main thread.
public sealed class ScoreIconLoader : MonoBehaviour
{
    [SerializeField] private string assetKey = "ScoreIcon";
    private LoadRequest currentRequest;

    private sealed class LoadRequest
    {
        public AsyncOperationHandle<GameObject> Handle;
        public Action<AsyncOperationHandle<GameObject>> Completion;
        public GameObject Instance;
        public bool OwnsHandle;
        public bool Retired;
        public bool Instantiating;
    }

    private void OnEnable()
    {
        RetireCurrentRequest();
        if (!this || !isActiveAndEnabled || currentRequest != null)
            return;
        var request = new LoadRequest();
        currentRequest = request;
        try
        {
            request.Handle = Addressables.LoadAssetAsync<GameObject>(assetKey);
            request.OwnsHandle = true;
            request.Completion = operation => Complete(request, operation);
            request.Handle.Completed += request.Completion;
        }
        catch (Exception exception)
        {
            Retire(request);
            Debug.LogException(exception, this);
        }
    }

    private void OnDisable() => RetireCurrentRequest();
    private void OnDestroy() => RetireCurrentRequest();

    private void Complete(LoadRequest request, AsyncOperationHandle<GameObject> operation)
    {
        if (request.Retired || !ReferenceEquals(currentRequest, request) || !this || !isActiveAndEnabled)
        {
            Retire(request);
            return;
        }

        if (!request.OwnsHandle || !operation.IsValid())
        {
            Debug.LogError("ScoreIcon load lost its owned operation handle.", this);
            Retire(request);
            return;
        }

        operation.Completed -= request.Completion;
        request.Completion = null;
        if (operation.Status != AsyncOperationStatus.Succeeded || !operation.Result)
        {
            Debug.LogError($"ScoreIcon load failed: {operation.OperationException}", this);
            Retire(request);
            return;
        }

        // Prefab Awake/OnEnable can disable this owner before Instantiate returns.
        // Keep this request's asset alive until the returned instance can be retired.
        request.Instantiating = true;
        try
        {
            request.Instance = Instantiate(operation.Result, transform);
        }
        catch (Exception exception)
        {
            Retire(request);
            Debug.LogException(exception, this);
        }
        finally
        {
            request.Instantiating = false;
            if (request.Retired || !ReferenceEquals(currentRequest, request) || !this || !isActiveAndEnabled)
                Retire(request);
        }
    }

    private void RetireCurrentRequest()
    {
        if (currentRequest != null)
            Retire(currentRequest);
    }

    private void Retire(LoadRequest request)
    {
        if (ReferenceEquals(currentRequest, request))
            currentRequest = null;
        request.Retired = true;
        if (request.Instantiating)
            return;

        // Clear ownership before destruction/release can invoke other callbacks.
        var instance = request.Instance;
        request.Instance = null;
        var handle = request.Handle;
        bool ownsHandle = request.OwnsHandle;
        request.OwnsHandle = false;
        var completion = request.Completion;
        request.Completion = null;
        if (ownsHandle && handle.IsValid() && completion != null)
            handle.Completed -= completion;
        if (instance)
        {
            instance.SetActive(false);
            Destroy(instance);
            if (ownsHandle)
                _ = ReleaseAfterDestructionAsync(instance, handle);
        }
        else if (ownsHandle && handle.IsValid())
            Addressables.Release(handle);
    }

    private static async Task ReleaseAfterDestructionAsync(GameObject instance, AsyncOperationHandle<GameObject> handle)
    {
        // Destroy is deferred. This continuation owns the acquisition independently
        // of the disabled/destroyed loader and resumes on Unity's main-thread context.
        while (instance)
            await Task.Yield();
        if (handle.IsValid())
            Addressables.Release(handle);
    }
}
